using TesterProject.BusinessEntities.InfoCredito;
using TesterProject.BusinessEntities.Telegram;
using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.PasswordManager;

namespace TesterProject.BusinessLogic.Demo
{
    /// <summary>
    /// Datos en memoria para el "modo demo": permite probar el sitio sin base de datos ni secretos.
    /// Los datos se comparten entre visitantes y se reinician cada vez que se reinicia la aplicación.
    /// </summary>
    public class DemoDataStore
    {
        public const string PasswordDemo = "1234";

        // Límites para que un visitante no pueda llenar la memoria del servidor.
        public const int MaxPersonas = 200;
        public const int MaxNucleos = 100;
        public const int MaxBugs = 100;
        public const int MaxMensajesTelegram = 500;

        internal readonly object Lock = new();

        internal List<Usuario> Usuarios { get; } = [];
        internal Dictionary<string, List<int>> RolesPorPagina { get; } = new(StringComparer.OrdinalIgnoreCase);
        internal List<Pais> Paises { get; } = [];
        internal List<Departamento> Departamentos { get; } = [];
        internal List<Localidad> Localidades { get; } = [];
        internal List<Relacion> Relaciones { get; } = [];
        internal List<InfoCreditoPersona> Personas { get; } = [];
        internal List<InfoCreditoNucleo> Nucleos { get; } = [];
        internal List<Bug> Bugs { get; } = [];
        internal List<TelegramResult> MensajesTelegram { get; } = [];

        internal int SiguienteIdNucleo { get; set; } = 1;

        public DemoDataStore()
        {
            CargarUsuariosYPermisos();
            CargarUbicaciones();
            CargarRelaciones();
            CargarPersonasYNucleos();
        }

        private void CargarUsuariosYPermisos()
        {
            // Mismos usuarios, roles y permisos que GenUtils_PostDeploy.sql
            Rol admin = new() { Id = 1, Nombre = "admin" };
            Rol testeo = new() { Id = 2, Nombre = "testeo" };
            Rol beta = new() { Id = 3, Nombre = "beta" };

            int id = 1;
            foreach ((string nombre, Rol rol) in new[] { ("admin", admin), ("testeo", testeo), ("beta", beta) })
            {
                PasswordHasher.HashResult hash = PasswordHasher.HashPassword(PasswordDemo);
                Usuarios.Add(new Usuario
                {
                    Id = id++,
                    NombreUsuario = nombre,
                    PasswordHash = hash.Hash,
                    PasswordSalt = hash.Salt,
                    FechaCreacion = DateTime.Today,
                    Roles = [rol]
                });
            }

            RolesPorPagina["home"] = [1, 2];
            RolesPorPagina["telegram"] = [1, 2, 3];
            RolesPorPagina["infoCredito/personas"] = [1, 2, 3];
            RolesPorPagina["infoCredito/nucleos"] = [1, 2, 3];
            RolesPorPagina["bugreport"] = [1, 3];
            RolesPorPagina["spotify"] = [1, 2, 3];
        }

        private void CargarUbicaciones()
        {
            Pais uruguay = new() { IdPais = 1, NombrePais = "Uruguay" };
            Pais argentina = new() { IdPais = 2, NombrePais = "Argentina" };
            Pais brasil = new() { IdPais = 3, NombrePais = "Brasil" };
            Paises.AddRange([argentina, brasil, uruguay]);

            var datos = new (Pais Pais, string Departamento, string[] Localidades)[]
            {
                (uruguay, "Montevideo", ["Montevideo"]),
                (uruguay, "Canelones", ["Canelones", "Las Piedras", "Pando", "Atlántida", "Ciudad de la Costa"]),
                (uruguay, "Maldonado", ["Maldonado", "Punta del Este", "San Carlos", "Piriápolis"]),
                (uruguay, "Colonia", ["Colonia del Sacramento", "Carmelo", "Nueva Helvecia"]),
                (uruguay, "San José", ["San José de Mayo", "Libertad", "Ciudad del Plata"]),
                (uruguay, "Salto", ["Salto"]),
                (uruguay, "Paysandú", ["Paysandú"]),
                (uruguay, "Rivera", ["Rivera", "Tranqueras"]),
                (uruguay, "Rocha", ["Rocha", "Chuy", "Castillos"]),
                (uruguay, "Tacuarembó", ["Tacuarembó", "Paso de los Toros"]),
                (argentina, "Buenos Aires", ["La Plata", "Mar del Plata"]),
                (argentina, "Ciudad Autónoma de Buenos Aires", ["Buenos Aires"]),
                (brasil, "Rio Grande do Sul", ["Porto Alegre", "Santana do Livramento"]),
            };

            int idDepartamento = 1;
            int idLocalidad = 1;
            foreach (var (pais, nombreDepartamento, localidades) in datos)
            {
                Departamento departamento = new() { IdDepartamento = idDepartamento++, NombreDepartamento = nombreDepartamento, Pais = pais };
                Departamentos.Add(departamento);
                foreach (string nombreLocalidad in localidades)
                {
                    Localidades.Add(new Localidad { IdLocalidad = idLocalidad++, NombreLocalidad = nombreLocalidad, Departamento = departamento });
                }
            }
        }

        private void CargarRelaciones()
        {
            Relaciones.AddRange(
            [
                new Relacion { IdRelacion = 0, DescripcionRelacion = "Ninguno" },
                new Relacion { IdRelacion = 1, DescripcionRelacion = "Amigos" },
                new Relacion { IdRelacion = 2, DescripcionRelacion = "Compañeros" },
                new Relacion { IdRelacion = 3, DescripcionRelacion = "Familia" },
                new Relacion { IdRelacion = 4, DescripcionRelacion = "Novios" },
            ]);
        }

        private void CargarPersonasYNucleos()
        {
            // Personas ficticias para que la demo tenga datos desde el primer momento.
            Localidad montevideo = Localidades.First(l => l.NombreLocalidad == "Montevideo");
            Localidad pando = Localidades.First(l => l.NombreLocalidad == "Pando");

            InfoCreditoPersona ana = NuevaPersona(11111111, "Ana", "María", "Pérez", "Gómez", new DateTime(1990, 4, 12), montevideo, "Av. 18 de Julio", 1234);
            InfoCreditoPersona juan = NuevaPersona(22222222, "Juan", null, "Pérez", "Rodríguez", new DateTime(1988, 9, 3), montevideo, "Av. 18 de Julio", 1234);
            InfoCreditoPersona lucia = NuevaPersona(33333333, "Lucía", null, "Fernández", "Silva", new DateTime(1995, 1, 25), pando, "Calle Treinta y Tres", 560);
            Personas.AddRange([ana, juan, lucia]);

            Nucleos.Add(new InfoCreditoNucleo
            {
                IdNucleo = SiguienteIdNucleo++,
                Relacion = Relaciones.First(r => r.IdRelacion == 3),
                Personas = [ana, juan]
            });
        }

        private static InfoCreditoPersona NuevaPersona(int documento, string nombre1, string? nombre2, string apellido1, string apellido2,
            DateTime nacimiento, Localidad localidad, string calle, int numero)
        {
            return new InfoCreditoPersona
            {
                IdPersona = documento,
                Documento = documento,
                PrimerNombre = nombre1,
                SegundoNombre = nombre2,
                PrimerApellido = apellido1,
                SegundoApellido = apellido2,
                FechaNacimiento = nacimiento,
                Direccion = new InfoCreditoDireccionPersona { Localidad = localidad, Calle = calle, Numero = numero },
                Contacto = new InfoCreditoContactoPersona { CorreoElectronico = $"{nombre1.ToLowerInvariant()}@ejemplo.com" }
            };
        }
    }
}
