using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using baskarhafriyat_website.Options;
using Microsoft.Extensions.Options;

namespace baskarhafriyat_website.Services
{
    public sealed class AzureBlobMediaStorageService : IMediaStorageService
    {
        private readonly BlobContainerClient _container;
        private readonly AzureBlobStorageOptions _options;

        public AzureBlobMediaStorageService(IOptions<MediaStorageOptions> options)
        {
            _options = options.Value.AzureBlob;

            if (string.IsNullOrWhiteSpace(_options.ConnectionString))
            {
                throw new InvalidOperationException("MediaStorage:AzureBlob:ConnectionString is required");
            }

            if (string.IsNullOrWhiteSpace(_options.ContainerName))
            {
                throw new InvalidOperationException("MediaStorage:AzureBlob:ContainerName is required");
            }

            var serviceClient = new BlobServiceClient(_options.ConnectionString);
            _container = serviceClient.GetBlobContainerClient(_options.ContainerName);
        }

        public async Task SaveAsync(string relativePath, Stream content, string contentType, CancellationToken cancellationToken)
        {
            if (_options.CreateContainerIfNotExists)
            {
                await _container.CreateIfNotExistsAsync(cancellationToken: cancellationToken);
            }

            var blobName = relativePath.TrimStart('/');
            var blobClient = _container.GetBlobClient(blobName);

            await blobClient.UploadAsync(content, new BlobUploadOptions
            {
                HttpHeaders = new BlobHttpHeaders { ContentType = contentType }
            }, cancellationToken);
        }

        public async Task DeleteAsync(string relativePath, CancellationToken cancellationToken)
        {
            var blobName = relativePath.TrimStart('/');
            var blobClient = _container.GetBlobClient(blobName);
            await blobClient.DeleteIfExistsAsync(cancellationToken: cancellationToken);
        }

        public string GetPublicUrl(string relativePath, string baseUrl)
        {
            var blobName = relativePath.TrimStart('/');

            if (!string.IsNullOrWhiteSpace(_options.PublicBaseUrl))
            {
                return $"{_options.PublicBaseUrl.TrimEnd('/')}/{blobName}";
            }

            return _container.GetBlobClient(blobName).Uri.ToString();
        }
    }
}
