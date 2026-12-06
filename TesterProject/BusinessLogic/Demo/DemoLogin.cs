using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.Interfaces.Utils;
using TesterProject.BusinessLogic.PasswordManager;

namespace TesterProject.BusinessLogic.Demo
{
    /// <summary>Login en memoria: usuarios admin, testeo y beta, todos con contraseña 1234.</summary>
    public class DemoLogin(DemoDataStore store) : ILogin
    {
        public Task<Usuario?> VerifyLogin(string userName, string password)
        {
            Usuario? usuario = Buscar(userName);
            if (usuario == null || string.IsNullOrEmpty(password) || !PasswordHasher.VerifyPassword(password, usuario.PasswordHash, usuario.PasswordSalt))
            {
                return Task.FromResult<Usuario?>(null);
            }

            return Task.FromResult<Usuario?>(usuario);
        }

        public Task<Usuario?> ObtenerUsuario(string userName) => Task.FromResult(Buscar(userName));

        public List<int> GetRolesPermitidosParaPagina(string pageRoute)
        {
            return store.RolesPorPagina.TryGetValue(pageRoute ?? string.Empty, out List<int>? roles) ? [.. roles] : [];
        }

        private Usuario? Buscar(string? userName)
        {
            Usuario? usuario = store.Usuarios.FirstOrDefault(u => string.Equals(u.NombreUsuario, userName, StringComparison.OrdinalIgnoreCase));
            if (usuario == null)
            {
                return null;
            }

            // Se devuelve una copia para que la sesión no modifique los datos compartidos.
            return new Usuario
            {
                Id = usuario.Id,
                NombreUsuario = usuario.NombreUsuario,
                PasswordHash = usuario.PasswordHash,
                PasswordSalt = usuario.PasswordSalt,
                FechaCreacion = usuario.FechaCreacion,
                Roles = usuario.Roles.Select(r => new Rol { Id = r.Id, Nombre = r.Nombre }).ToList()
            };
        }
    }
}
