using Amazon;
using Amazon.S3;
using Amazon.S3.Model;
using baskarhafriyat_website.Options;
using Microsoft.Extensions.Options;

namespace baskarhafriyat_website.Services
{
    public sealed class S3MediaStorageService : IMediaStorageService
    {
        private readonly IAmazonS3 _client;
        private readonly S3StorageOptions _options;

        public S3MediaStorageService(IOptions<MediaStorageOptions> options)
        {
            _options = options.Value.S3;

            if (string.IsNullOrWhiteSpace(_options.BucketName))
            {
                throw new InvalidOperationException("MediaStorage:S3:BucketName is required");
            }

            var config = new AmazonS3Config();

            if (!string.IsNullOrWhiteSpace(_options.Region))
            {
                config.RegionEndpoint = RegionEndpoint.GetBySystemName(_options.Region);
            }

            if (!string.IsNullOrWhiteSpace(_options.ServiceUrl))
            {
                config.ServiceURL = _options.ServiceUrl;
                config.ForcePathStyle = true;
            }

            if (string.IsNullOrWhiteSpace(_options.AccessKey) || string.IsNullOrWhiteSpace(_options.SecretKey))
            {
                _client = new AmazonS3Client(config);
            }
            else
            {
                _client = new AmazonS3Client(_options.AccessKey, _options.SecretKey, config);
            }
        }

        public async Task SaveAsync(string relativePath, Stream content, string contentType, CancellationToken cancellationToken)
        {
            var key = relativePath.TrimStart('/');

            var request = new PutObjectRequest
            {
                BucketName = _options.BucketName,
                Key = key,
                InputStream = content,
                ContentType = contentType
            };

            if (_options.UsePublicReadAcl)
            {
                request.CannedACL = S3CannedACL.PublicRead;
            }

            await _client.PutObjectAsync(request, cancellationToken);
        }

        public async Task DeleteAsync(string relativePath, CancellationToken cancellationToken)
        {
            var key = relativePath.TrimStart('/');
            await _client.DeleteObjectAsync(new DeleteObjectRequest
            {
                BucketName = _options.BucketName,
                Key = key
            }, cancellationToken);
        }

        public string GetPublicUrl(string relativePath, string baseUrl)
        {
            var key = relativePath.TrimStart('/');

            if (!string.IsNullOrWhiteSpace(_options.PublicBaseUrl))
            {
                return $"{_options.PublicBaseUrl.TrimEnd('/')}/{key}";
            }

            if (!string.IsNullOrWhiteSpace(_options.ServiceUrl))
            {
                return $"{_options.ServiceUrl.TrimEnd('/')}/{_options.BucketName}/{key}";
            }

            if (!string.IsNullOrWhiteSpace(_options.Region))
            {
                return $"https://{_options.BucketName}.s3.{_options.Region}.amazonaws.com/{key}";
            }

            return $"https://{_options.BucketName}.s3.amazonaws.com/{key}";
        }
    }
}
