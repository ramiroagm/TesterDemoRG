using TesterProject.BusinessLogic.Configuracion;
using TesterProject.BusinessLogic.Demo;
using TesterProject.BusinessLogic.InfoCredito.Nucleos;
using TesterProject.BusinessLogic.InfoCredito.Personas;
using TesterProject.BusinessLogic.Interfaces.InfoCredito;
using TesterProject.BusinessLogic.Interfaces.Telegram;
using TesterProject.BusinessLogic.Interfaces.Utils;
using TesterProject.BusinessLogic.Spotify;
using TesterProject.BusinessLogic.TelegramBot;
using TesterProject.BusinessLogic.Utils;

namespace TesterBlazor
{
    public static class ServiceCollectionExtensions
    {
        /// <summary>
        /// Registra los servicios de la librería. Si hay una cadena de conexión configurada
        /// (ConnectionStrings:MemitoDB) se usa SQL Server; si no, todo funciona en "modo demo" con datos en memoria.
        /// </summary>
        public static IServiceCollection AddBusinessLogicServices(this IServiceCollection services, IConfiguration configuration)
        {
            // Todos los secretos salen de la configuración (appsettings, user-secrets o variables de entorno).
            SecretProvider.Configure(key => configuration[key]);

            bool usarBaseDeDatos = SecretProvider.IsConfigured(SecretProvider.ConnectionStringKey);
            services.AddSingleton(new ModoDatos(usarBaseDeDatos));

            if (usarBaseDeDatos)
            {
                services.AddScoped<IPersonas, PersonasDatabaseInformation>();
                services.AddScoped<INucleos, NucleosDatabaseInformation>();
                services.AddScoped<IUtils, Utils>();
                services.AddScoped<ILogin, Login>();
                services.AddSingleton<ITelegramDatabaseInformation, TelegramDatabaseInformation>();
            }
            else
            {
                services.AddSingleton<DemoDataStore>();
                services.AddScoped<IPersonas, DemoPersonas>();
                services.AddScoped<INucleos, DemoNucleos>();
                services.AddScoped<IUtils, DemoUtils>();
                services.AddScoped<ILogin, DemoLogin>();
                services.AddSingleton<ITelegramDatabaseInformation, DemoTelegramInformation>();
            }

            // Un único bot y un único cliente de Spotify para todo el sitio.
            services.AddSingleton(sp => new TelegramConnector(sp.GetRequiredService<ITelegramDatabaseInformation>()));
            services.AddSingleton<SpotifyConnector>();
            services.AddScoped<SessionState>();
            return services;
        }
    }

    /// <summary>Indica si el sitio usa SQL Server o datos de demostración en memoria.</summary>
    public record ModoDatos(bool UsaBaseDeDatos)
    {
        public bool EsDemo => !UsaBaseDeDatos;
    }
}
