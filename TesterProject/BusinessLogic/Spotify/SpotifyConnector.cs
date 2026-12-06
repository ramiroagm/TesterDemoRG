using SpotifyAPI.Web;
using TesterProject.BusinessLogic.Configuracion;

namespace TesterProject.BusinessLogic.Spotify
{
    /// <summary>Resultado simplificado de una búsqueda en Spotify, listo para mostrar en pantalla.</summary>
    public record SpotifyResultado(string Tipo, string Nombre, string Detalle, string? ImagenUrl, string? SpotifyUrl);

    /// <summary>
    /// Conector a la API pública de Spotify usando "Client Credentials" (no necesita que el visitante inicie sesión).
    /// Las credenciales se leen de la configuración: Spotify:ClientId y Spotify:ClientSecret.
    /// </summary>
    public class SpotifyConnector
    {
        private readonly Lazy<SpotifyClient?> _cliente = new(CrearCliente);

        public static bool IsConfigured =>
            SecretProvider.IsConfigured(SecretProvider.SpotifyClientIdKey, SecretProvider.SpotifyClientSecretKey);

        /// <summary>Busca canciones, artistas y álbumes que coincidan con el texto.</summary>
        public async Task<List<SpotifyResultado>> BuscarAsync(string texto, int limite = 5, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(texto))
            {
                return [];
            }

            SpotifyClient cliente = _cliente.Value ?? throw new InvalidOperationException("Spotify no está configurado en este servidor.");
            SearchRequest pedido = new(SearchRequest.Types.Track | SearchRequest.Types.Artist | SearchRequest.Types.Album, texto.Trim())
            {
                Limit = Math.Clamp(limite, 1, 10),
                Market = "UY"
            };

            SearchResponse respuesta = await cliente.Search.Item(pedido, cancellationToken);
            List<SpotifyResultado> resultados = [];

            foreach (FullArtist artista in respuesta.Artists?.Items ?? [])
            {
                string generos = artista.Genres?.Count > 0 ? string.Join(", ", artista.Genres.Take(3)) : "Sin géneros";
                resultados.Add(new SpotifyResultado("Artista", artista.Name, generos,
                    artista.Images?.LastOrDefault()?.Url, artista.ExternalUrls?.GetValueOrDefault("spotify")));
            }

            foreach (FullTrack cancion in respuesta.Tracks?.Items ?? [])
            {
                string artistas = string.Join(", ", cancion.Artists.Select(a => a.Name));
                TimeSpan duracion = TimeSpan.FromMilliseconds(cancion.DurationMs);
                resultados.Add(new SpotifyResultado("Canción", cancion.Name, $"{artistas} · {cancion.Album?.Name} · {duracion:m\\:ss}",
                    cancion.Album?.Images?.LastOrDefault()?.Url, cancion.ExternalUrls?.GetValueOrDefault("spotify")));
            }

            foreach (SimpleAlbum album in respuesta.Albums?.Items ?? [])
            {
                string artistas = string.Join(", ", album.Artists.Select(a => a.Name));
                resultados.Add(new SpotifyResultado("Álbum", album.Name, $"{artistas} · {album.ReleaseDate}",
                    album.Images?.LastOrDefault()?.Url, album.ExternalUrls?.GetValueOrDefault("spotify")));
            }

            return resultados;
        }

        private static SpotifyClient? CrearCliente()
        {
            string? clientId = SecretProvider.Get(SecretProvider.SpotifyClientIdKey);
            string? clientSecret = SecretProvider.Get(SecretProvider.SpotifyClientSecretKey);
            if (clientId == null || clientSecret == null)
            {
                return null;
            }

            SpotifyClientConfig config = SpotifyClientConfig
                .CreateDefault()
                .WithAuthenticator(new ClientCredentialsAuthenticator(clientId, clientSecret));
            return new SpotifyClient(config);
        }
    }
}
