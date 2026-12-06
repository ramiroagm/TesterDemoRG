using TesterProject.BusinessLogic.Configuracion;

namespace TesterProject.DataAccess
{
    public class DatabaseConnector
    {
        /// <summary>
        /// Cadena de conexión a SQL Server. Se lee de la configuración ("ConnectionStrings:MemitoDB"
        /// o la variable de entorno ConnectionStrings__MemitoDB). Ya no depende de Google Cloud.
        /// </summary>
        public static string GetConnectionString() => SecretProvider.GetRequired(SecretProvider.ConnectionStringKey);

        public static Task<string> GetConnectionStringAsync() => Task.FromResult(GetConnectionString());
    }
}
