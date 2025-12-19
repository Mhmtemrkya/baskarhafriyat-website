using System.ComponentModel.DataAnnotations;

namespace baskarhafriyat_website.Options
{
    public sealed class MediaStorageOptions
    {
        public const string SectionName = "MediaStorage";

        [Required]
        public string Provider { get; set; } = "Local";

        public string? PublicBaseUrl { get; set; }

        public AzureBlobStorageOptions AzureBlob { get; set; } = new();

        public S3StorageOptions S3 { get; set; } = new();
    }

    public sealed class AzureBlobStorageOptions
    {
        public string ConnectionString { get; set; } = string.Empty;

        public string ContainerName { get; set; } = "uploads";

        public string? PublicBaseUrl { get; set; }

        public bool CreateContainerIfNotExists { get; set; } = true;
    }

    public sealed class S3StorageOptions
    {
        public string AccessKey { get; set; } = string.Empty;

        public string SecretKey { get; set; } = string.Empty;

        public string Region { get; set; } = string.Empty;

        public string BucketName { get; set; } = string.Empty;

        public string? ServiceUrl { get; set; }

        public string? PublicBaseUrl { get; set; }

        public bool UsePublicReadAcl { get; set; } = true;
    }
}
