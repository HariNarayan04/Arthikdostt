import { LucideIcon } from 'lucide-react';
import { Card } from '@/components/ui/card';

interface SummaryCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  variant?: 'default' | 'success' | 'destructive';
}

const SummaryCard = ({ title, value, icon: Icon, trend, variant = 'default' }: SummaryCardProps) => {
  const variantClasses = {
    default: 'border-border',
    success: 'border-secondary/30 bg-secondary/5',
    destructive: 'border-destructive/30 bg-destructive/5',
  };
  
  const iconVariantClasses = {
    default: 'text-primary bg-primary/10',
    success: 'text-secondary bg-secondary/10',
    destructive: 'text-destructive bg-destructive/10',
  };
  
  return (
    <Card className={`p-6 shadow-card transition-smooth hover:shadow-lg ${variantClasses[variant]}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-muted-foreground font-medium">{title}</p>
          <h3 className="text-3xl font-bold mt-2">{value}</h3>
          {trend && (
            <p className={`text-sm mt-2 ${trend.isPositive ? 'text-success' : 'text-destructive'}`}>
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}% from last month
            </p>
          )}
        </div>
        <div className={`p-3 rounded-lg ${iconVariantClasses[variant]}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  );
};

export default SummaryCard;
