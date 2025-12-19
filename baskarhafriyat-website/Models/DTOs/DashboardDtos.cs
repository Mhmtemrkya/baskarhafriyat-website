namespace baskarhafriyat_website.Models.DTOs
{
    public sealed class DashboardStatsDto
    {
        public int TotalVisitors { get; set; }
        public int TotalSubmissions { get; set; }
        public int MachineCount { get; set; }
        public int ServiceCount { get; set; }
    }

    public sealed class DashboardRecentActivityDto
    {
        public string Type { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public sealed class DashboardChartPointDto
    {
        public DateTime Date { get; set; }
        public int Value { get; set; }
    }

    public sealed class DashboardChartDto
    {
        public string Period { get; set; } = string.Empty;
        public IReadOnlyList<DashboardChartPointDto> Points { get; set; } = Array.Empty<DashboardChartPointDto>();
    }
}
