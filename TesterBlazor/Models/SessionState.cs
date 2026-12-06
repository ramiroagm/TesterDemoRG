using Microsoft.AspNetCore.Components.Server.ProtectedBrowserStorage;
using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.Interfaces.Utils;

public class SessionState
{
    private const string ClaveUsuario = "user";

    private readonly ProtectedLocalStorage _storage;
    private readonly ILogin _login;
    private bool _isClientSideInitialized;

    public Usuario? UsuarioActual { get; private set; }
    public bool IsAuthenticated => UsuarioActual != null;

    public SessionState(ProtectedLocalStorage storage, ILogin login)
    {
        _storage = storage;
        _login = login;
    }

    // Se mantiene por compatibilidad con los componentes que la llaman antes del primer render.
    public Task InitializeAsync() => Task.CompletedTask;

    // Se ejecuta después del primer render (requiere JS interop).
    // El nombre de usuario se guarda cifrado con Data Protection: no se puede "falsificar" la sesión editando el localStorage.
    public async Task InitializeClientSideAsync()
    {
        if (_isClientSideInitialized) return;

        try
        {
            ProtectedBrowserStorageResult<string> guardado = await _storage.GetAsync<string>(ClaveUsuario);
            if (guardado.Success && !string.IsNullOrEmpty(guardado.Value))
            {
                UsuarioActual = await _login.ObtenerUsuario(guardado.Value);
            }
        }
        catch (System.Security.Cryptography.CryptographicException)
        {
            // Valor viejo o manipulado: se descarta y el usuario vuelve a iniciar sesión.
            await _storage.DeleteAsync(ClaveUsuario);
        }

        _isClientSideInitialized = true;
    }

    public async Task SetUserAsync(Usuario? user)
    {
        UsuarioActual = user;
        if (user != null)
            await _storage.SetAsync(ClaveUsuario, user.NombreUsuario);
        else
            await _storage.DeleteAsync(ClaveUsuario);
    }
}
