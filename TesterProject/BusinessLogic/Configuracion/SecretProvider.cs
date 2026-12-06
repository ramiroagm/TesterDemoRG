namespace TesterProject.BusinessLogic.Configuracion
{
    /// <summary>
    /// Punto único para leer secretos y cadenas de conexión.
    /// Reemplaza a Google Cloud Secret Manager: los valores salen de la configuración de la aplicación
    /// (appsettings, user-secrets o variables de entorno del servidor). Nunca se guardan en el repositorio.
    /// </summary>
    public static class SecretProvider
    {
        public const string ConnectionStringKey = "ConnectionStrings:MemitoDB";
        public const string TelegramTokenKey = "Telegram:BotToken";
        public const string SpotifyClientIdKey = "Spotify:ClientId";
        public const string SpotifyClientSecretKey = "Spotify:ClientSecret";

        private static Func<string, string?> _lookup = LeerVariableDeEntorno;

        /// <summary>
        /// Permite a la aplicación anfitriona (Blazor, API, Worker) indicar de dónde leer los valores,
        /// normalmente <c>key => configuration[key]</c>.
        /// </summary>
        public static void Configure(Func<string, string?> lookup)
        {
            _lookup = lookup ?? throw new ArgumentNullException(nameof(lookup));
        }

        /// <summary>Devuelve el valor o null si no está configurado (o está vacío).</summary>
        public static string? Get(string key)
        {
            string? value = _lookup(key);
            return string.IsNullOrWhiteSpace(value) ? null : value;
        }

        /// <summary>Devuelve el valor o lanza una excepción con un mensaje claro de qué falta.</summary>
        public static string GetRequired(string key)
        {
            return Get(key) ?? throw new InvalidOperationException(
                $"Falta configurar '{key}'. Definilo en appsettings, user-secrets o como variable de entorno '{key.Replace(":", "__")}'.");
        }

        public static bool IsConfigured(params string[] keys) => keys.All(k => Get(k) != null);

        // Las variables de entorno usan "__" en lugar de ":" (convención de .NET).
        private static string? LeerVariableDeEntorno(string key) => Environment.GetEnvironmentVariable(key.Replace(":", "__"));
    }
}
