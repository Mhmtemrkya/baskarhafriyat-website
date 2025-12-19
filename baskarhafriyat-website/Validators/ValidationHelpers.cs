using System;
using System.Text.RegularExpressions;

namespace baskarhafriyat_website.Validators
{
    internal static class ValidationHelpers
    {
        internal static bool IsValidHttpUrl(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return true;
            }

            return Uri.TryCreate(value, UriKind.Absolute, out var uri)
                && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps);
        }

        internal static bool IsValidHttpsUrl(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return true;
            }

            return Uri.TryCreate(value, UriKind.Absolute, out var uri)
                && uri.Scheme == Uri.UriSchemeHttps;
        }

        internal static bool IsValidUrlOrRelativePath(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return true;
            }

            if (value.StartsWith("/", StringComparison.Ordinal))
            {
                return true;
            }

            return IsValidHttpUrl(value);
        }

        internal static bool IsValidSafeLink(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return true;
            }

            if (value.StartsWith("#", StringComparison.Ordinal))
            {
                return true;
            }

            if (value.StartsWith("/", StringComparison.Ordinal))
            {
                return true;
            }

            if (!Uri.TryCreate(value, UriKind.Absolute, out var uri))
            {
                return false;
            }

            return uri.Scheme == Uri.UriSchemeHttp
                || uri.Scheme == Uri.UriSchemeHttps
                || uri.Scheme.Equals("mailto", StringComparison.OrdinalIgnoreCase)
                || uri.Scheme.Equals("tel", StringComparison.OrdinalIgnoreCase);
        }

        internal static bool IsAllowedGoogleMapsEmbedHost(string host)
        {
            if (string.IsNullOrWhiteSpace(host))
            {
                return false;
            }

            host = host.Trim().ToLowerInvariant();

            if (host == "google.com" || host.EndsWith(".google.com", StringComparison.Ordinal))
            {
                return true;
            }

            if (host == "google.com.tr" || host.EndsWith(".google.com.tr", StringComparison.Ordinal))
            {
                return true;
            }

            return false;
        }

        internal static bool TryExtractIframeSrc(string iframeHtml, out string src)
        {
            src = string.Empty;

            if (string.IsNullOrWhiteSpace(iframeHtml))
            {
                return false;
            }

            var matches = Regex.Matches(
                iframeHtml,
                "(?:^|\\s)src\\s*=\\s*([\"'])(?<src>[^\"']+)\\1",
                RegexOptions.IgnoreCase | RegexOptions.Singleline);

            if (matches.Count != 1)
            {
                return false;
            }

            src = matches[0].Groups["src"].Value;
            return !string.IsNullOrWhiteSpace(src);
        }

        internal static bool IsAllowedGoogleMapsEmbedUri(Uri uri)
        {
            if (uri == null)
            {
                return false;
            }

            if (!string.Equals(uri.Scheme, Uri.UriSchemeHttps, StringComparison.OrdinalIgnoreCase))
            {
                return false;
            }

            if (!IsAllowedGoogleMapsEmbedHost(uri.Host))
            {
                return false;
            }

            var path = uri.AbsolutePath;
            return path.StartsWith("/maps/embed", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/maps/d/embed", StringComparison.OrdinalIgnoreCase);
        }

        internal static bool IsValidGoogleMapsEmbedHtml(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return true;
            }

            var iframeMatches = Regex.Matches(value, "<\\s*iframe\\b", RegexOptions.IgnoreCase);
            if (iframeMatches.Count != 1)
            {
                return false;
            }

            if (!TryExtractIframeSrc(value, out var src))
            {
                return false;
            }

            if (!Uri.TryCreate(src, UriKind.Absolute, out var uri))
            {
                return false;
            }

            return IsAllowedGoogleMapsEmbedUri(uri);
        }
    }
}
