import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ReportFiltersProps {
  startDate: string;
  setStartDate: (date: string) => void;
  endDate: string;
  setEndDate: (date: string) => void;
  interval: string;
  setInterval: (interval: string) => void;
  reportType: string;
  setReportType: (type: string) => void;
}

export function ReportFilters({ 
  startDate, 
  setStartDate, 
  endDate, 
  setEndDate, 
  interval, 
  setInterval,
  reportType,
  setReportType
}: ReportFiltersProps) {
  const handleQuickSelect = (days: number) => {
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    
    setEndDate(end.toISOString().split('T')[0]);
    setStartDate(start.toISOString().split('T')[0]);
  };

  const handleThisMonth = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(end.toISOString().split('T')[0]);
  };
  
  const handleThisYear = () => {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    
    setStartDate(start.toISOString().split('T')[0]);
    setEndDate(now.toISOString().split('T')[0]);
  };

  return (
    <div className="flex flex-wrap items-center gap-4 mb-6 bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
      <div className="flex items-center gap-2">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">From</span>
          <Input 
            type="date" 
            value={startDate} 
            onChange={(e) => setStartDate(e.target.value)}
            className="w-[160px] h-10 rounded-xl border-gray-200"
          />
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">To</span>
          <Input 
            type="date" 
            value={endDate} 
            onChange={(e) => setEndDate(e.target.value)}
            className="w-[160px] h-10 rounded-xl border-gray-200"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Report Type</span>
        <Select value={reportType} onValueChange={setReportType}>
          <SelectTrigger className="w-[180px] h-10 rounded-xl border-gray-200">
            <SelectValue placeholder="Select Report" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-gray-100 shadow-xl">
            <SelectItem value="sales">Total Sales</SelectItem>
            <SelectItem value="products">Product Wise Orders</SelectItem>
            <SelectItem value="agents">Agent Wise Report</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {reportType === "sales" && (
        <div className="flex flex-col gap-1">
          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Grouping</span>
          <Select value={interval} onValueChange={setInterval}>
            <SelectTrigger className="w-[140px] h-10 rounded-xl border-gray-200">
              <SelectValue placeholder="Interval" />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-gray-100 shadow-xl">
              <SelectItem value="day">Daily</SelectItem>
              <SelectItem value="week">Weekly</SelectItem>
              <SelectItem value="month">Monthly</SelectItem>
              <SelectItem value="year">Yearly</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      <div className="flex flex-col gap-1">
        <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest px-1">Presets</span>
        <div className="flex items-center gap-2 h-10">
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-lg border-gray-200 hover:bg-gray-50 h-8"
            onClick={() => handleQuickSelect(7)}
          >
            7 Days
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-lg border-gray-200 hover:bg-gray-50 h-8"
            onClick={() => handleQuickSelect(30)}
          >
            30 Days
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-lg border-gray-200 hover:bg-gray-50 h-8"
            onClick={handleThisMonth}
          >
            This Month
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            className="rounded-lg border-gray-200 hover:bg-gray-50 h-8"
            onClick={handleThisYear}
          >
            This Year
          </Button>
        </div>
      </div>
    </div>
  );
}
