using TesterProject.BusinessEntities.Utils;

namespace TesterProject.BusinessLogic.Interfaces.Utils
{
    public interface ILogin
    {
        Task<Usuario?> VerifyLogin(string userName, string password);
        List<int> GetRolesPermitidosParaPagina(string pageRoute);

        /// <summary>Obtiene el usuario con sus roles (sin validar contraseña), para restaurar una sesión ya iniciada.</summary>
        Task<Usuario?> ObtenerUsuario(string userName);
    }
}