from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import easyocr
import google.generativeai as genai
import os
from dotenv import load_dotenv
import uvicorn
import json

# Load environment variables
load_dotenv()

# Initialize FastAPI app
app = FastAPI(title="Receipt OCR API")

# Mount static files
app.mount("/static", StaticFiles(directory="static", html=True), name="static")

@app.get("/")
async def read_root():
    return FileResponse('static/index.html')

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize EasyOCR
reader = easyocr.Reader(['en'])

# Configure Gemini
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))
model = genai.GenerativeModel('gemini-2.0-flash')

# Pydantic model matching MongoDB schema
class Transaction(BaseModel):
    userId: str = Field(..., description="User ID reference (ObjectId)")
    date: datetime = Field(default_factory=datetime.now, description="Transaction date")
    title: str = Field(
        ...,
        max_length=200,
        description="Transaction title/description",
        min_length=1
    )
    category: str = Field(
        ...,
        enum=[
            'Food & Dining',
            'Transportation',
            'Shopping',
            'Entertainment',
            'Bills & Utilities',
            'Healthcare',
            'Education',
            'Travel',
            'Business',
            'Income',
            'Other'
        ],
        description="Transaction category"
    )
    type: str = Field(
        ...,
        enum=['income', 'expense'],
        description="Transaction type"
    )
    amount: float = Field(
        ...,
        gt=0.01,
        description="Transaction amount (must be greater than 0.01)"
    )
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

async def parse_receipt_with_gemini(text: str) -> Transaction:
    """Parse receipt text into a structured transaction using Gemini."""
    prompt = f"""
    Analyze this receipt text and extract the following information in JSON format. Follow the schema EXACTLY:
    {text}
    
    Required fields and validation rules:
    - userId: (use "default" for now)
    - date: (in ISO format YYYY-MM-DD, required)
    - title: (merchant name/description, required, must be between 1-200 characters)
    - category: (required, must be EXACTLY one of: Food & Dining, Transportation, Shopping, Entertainment, Bills & Utilities, Healthcare, Education, Travel, Business, Income, Other)
    - type: (required, must be EXACTLY either "income" or "expense")
    - amount: (required, must be number greater than 0.01)
    
    The response MUST strictly follow these rules:
    1. All fields are required - no optional fields
    2. Values must match exactly with the enum options provided
    3. Title must be between 1-200 characters
    4. Amount must be a number greater than 0.01
    5. Date must be a valid ISO format date
    
    Format the response as a valid JSON object with all these fields."""
    
    response = await model.generate_content_async(prompt)
    try:
        # Extract JSON from the response
        json_str = response.text
        # If the response is wrapped in ```json ```, remove it
        if "```json" in json_str:
            json_str = json_str.split("```json")[1].split("```")[0]
        elif "```" in json_str:
            json_str = json_str.split("```")[1].split("```")[0]
            
        data = json.loads(json_str)
        # Convert the date string to datetime
        data['date'] = datetime.fromisoformat(data['date'])
        return Transaction(**data)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to parse Gemini response: {str(e)}")

@app.post("/api/process-receipt/", response_model=Transaction)
async def process_receipt(file: UploadFile = File(...)):
    try:
        # Read the image file
        contents = await file.read()
        
        # Save the image temporarily (EasyOCR needs a file path)
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as f:
            f.write(contents)
        
        # Perform OCR
        ocr_results = reader.readtext(temp_path)
        
        # Extract text from OCR results
        extracted_text = " ".join([text[1] for text in ocr_results])
        
        # Process with Gemini
        transaction = await parse_receipt_with_gemini(extracted_text)
        
        # Calculate confidence score based on OCR results
        confidence = sum([result[2] for result in ocr_results]) / len(ocr_results) if ocr_results else 0.0
        
        # Set timestamps
        transaction.created_at = datetime.now()
        transaction.updated_at = transaction.created_at
        
        # Clean up temporary file
        os.remove(temp_path)
        
        return transaction
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
