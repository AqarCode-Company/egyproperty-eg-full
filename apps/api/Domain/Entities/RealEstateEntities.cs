namespace EgyProperty.Api.Domain.Entities;

public sealed class Developer
{
    public Guid Id { get; set; }
    public required string Slug { get; set; }
    public required string NameEn { get; set; }
    public required string NameAr { get; set; }
    public int FoundedYear { get; set; }
    public required string HeadquartersEn { get; set; }
    public required string HeadquartersAr { get; set; }
    public required string SummaryEn { get; set; }
    public required string SummaryAr { get; set; }
    public int DeliveredUnits { get; set; }
    public int ActiveProjectsCount { get; set; }
    public decimal LandBankMillionSqm { get; set; }
    public required string CoverImage { get; set; }
    public ICollection<Project> Projects { get; set; } = new List<Project>();
}

public sealed class Project
{
    public Guid Id { get; set; }
    public required string Slug { get; set; }
    public required string NameEn { get; set; }
    public required string NameAr { get; set; }
    public required string TaglineEn { get; set; }
    public required string TaglineAr { get; set; }
    public required string DescriptionEn { get; set; }
    public required string DescriptionAr { get; set; }
    public required string District { get; set; }
    public Guid DeveloperId { get; set; }
    public Developer? Developer { get; set; }
    public decimal StartingPriceEgp { get; set; }
    public int MinAreaSqm { get; set; }
    public int MaxAreaSqm { get; set; }
    public int DeliveryYear { get; set; }
    public int DownPaymentPercent { get; set; }
    public int InstallmentYears { get; set; }
    public int ConstructionProgress { get; set; }
    public required string HeroImage { get; set; }
    public bool Featured { get; set; }
    public ICollection<Property> Properties { get; set; } = new List<Property>();
}

public sealed class Property
{
    public Guid Id { get; set; }
    public required string Slug { get; set; }
    public required string ReferenceCode { get; set; }
    public required string TitleEn { get; set; }
    public required string TitleAr { get; set; }
    public required string SummaryEn { get; set; }
    public required string SummaryAr { get; set; }
    public required string DescriptionEn { get; set; }
    public required string DescriptionAr { get; set; }
    public required string District { get; set; }
    public required string Type { get; set; }
    public required string Status { get; set; }
    public required string Purpose { get; set; }
    public decimal PriceEgp { get; set; }
    public int AreaSqm { get; set; }
    public int Bedrooms { get; set; }
    public int Bathrooms { get; set; }
    public int DownPaymentPercent { get; set; }
    public int InstallmentYears { get; set; }
    public int DeliveryYear { get; set; }
    public bool Featured { get; set; }
    public Guid ProjectId { get; set; }
    public Project? Project { get; set; }
    public required string HeroImage { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
    public DateTimeOffset UpdatedAt { get; set; } = DateTimeOffset.UtcNow;
}

public sealed class Lead
{
    public Guid Id { get; set; }
    public required string FullName { get; set; }
    public required string Email { get; set; }
    public required string Phone { get; set; }
    public string PreferredLocale { get; set; } = "en";
    public Guid? PropertyId { get; set; }
    public Guid? ProjectId { get; set; }
    public decimal? BudgetEgp { get; set; }
    public required string Message { get; set; }
    public string Source { get; set; } = "property_detail";
    public string Status { get; set; } = "new";
    public string AssignedAdvisor { get; set; } = "Nourhan Tarek";
    public string? Notes { get; set; }
    public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.UtcNow;
}
