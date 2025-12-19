namespace baskarhafriyat_website.Services
{
    public interface IMediaStorageService
    {
        Task SaveAsync(string relativePath, Stream content, string contentType, CancellationToken cancellationToken);

        Task DeleteAsync(string relativePath, CancellationToken cancellationToken);

        string GetPublicUrl(string relativePath, string baseUrl);
    }
}
