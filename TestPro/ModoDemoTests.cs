using TesterProject.BusinessEntities.InfoCredito;
using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.Configuracion;
using TesterProject.BusinessLogic.Demo;

namespace TestPro
{
    [TestClass]
    public sealed class ModoDemoTests
    {
        private static InfoCreditoPersona Persona(int documento) => new()
        {
            Documento = documento,
            PrimerNombre = "Prueba",
            PrimerApellido = "Demo",
            SegundoApellido = "Test",
            FechaNacimiento = new DateTime(2000, 1, 1)
        };

        [TestMethod]
        public async Task Login_UsuarioDePruebaConPasswordCorrecta_DevuelveUsuarioConRoles()
        {
            DemoLogin login = new(new DemoDataStore());

            Usuario? usuario = await login.VerifyLogin("testeo", DemoDataStore.PasswordDemo);

            Assert.IsNotNull(usuario);
            Assert.AreEqual("testeo", usuario.NombreUsuario);
            Assert.IsTrue(usuario.Roles.Count > 0);
        }

        [TestMethod]
        public async Task Login_PasswordIncorrecta_DevuelveNull()
        {
            DemoLogin login = new(new DemoDataStore());

            Assert.IsNull(await login.VerifyLogin("testeo", "otra"));
            Assert.IsNull(await login.VerifyLogin("noexiste", DemoDataStore.PasswordDemo));
        }

        [TestMethod]
        public void Permisos_RespetanLosRolesDeLaBase()
        {
            DemoLogin login = new(new DemoDataStore());

            // bugreport: admin (1) y beta (3), igual que GenUtils_PostDeploy.sql
            CollectionAssert.AreEquivalent(new List<int> { 1, 3 }, login.GetRolesPermitidosParaPagina("bugreport"));
            Assert.AreEqual(0, login.GetRolesPermitidosParaPagina("no-existe").Count);
        }

        [TestMethod]
        public async Task Personas_NoPermiteDocumentoRepetido()
        {
            DemoPersonas personas = new(new DemoDataStore());

            Assert.IsTrue(await personas.CrearPersona(Persona(44444444)));
            Assert.IsFalse(await personas.CrearPersona(Persona(44444444)));
            Assert.AreEqual(1, (await personas.ObtenerPersonas(44444444)).Count);
        }

        [TestMethod]
        public async Task Nucleos_CrearBuscarYQuitarPersona()
        {
            DemoDataStore store = new();
            DemoPersonas personas = new(store);
            DemoNucleos nucleos = new(store);
            _ = await personas.CrearPersona(Persona(55555555));
            _ = await personas.CrearPersona(Persona(66666666));

            bool creado = await nucleos.CrearNucleo(new InfoCreditoNucleo
            {
                Relacion = new Relacion { IdRelacion = 1 },
                Personas = [Persona(55555555), Persona(66666666)]
            });
            Assert.IsTrue(creado);

            List<InfoCreditoNucleo> encontrados = await nucleos.ObtenerNucleos(documento: 55555555);
            Assert.AreEqual(1, encontrados.Count);
            Assert.AreEqual(2, encontrados[0].Personas.Count);
            Assert.AreEqual("Amigos", encontrados[0].Relacion.DescripcionRelacion);

            Assert.IsTrue(await nucleos.QuitarPersonaNucleo(encontrados[0].IdNucleo, 55555555));
            Assert.AreEqual(0, (await nucleos.ObtenerNucleos(documento: 55555555)).Count);
            Assert.AreEqual(1, (await nucleos.ObtenerPersonasPorNucleo(encontrados[0].IdNucleo)).Count);
        }

        [TestMethod]
        public async Task Nucleos_ConPersonaInexistente_NoSeCrea()
        {
            DemoNucleos nucleos = new(new DemoDataStore());

            bool creado = await nucleos.CrearNucleo(new InfoCreditoNucleo
            {
                Relacion = new Relacion { IdRelacion = 1 },
                Personas = [Persona(99999999)]
            });

            Assert.IsFalse(creado);
        }

        [TestMethod]
        public async Task Utils_UbicacionesEncadenadas()
        {
            DemoUtils utils = new(new DemoDataStore());

            Pais uruguay = (await utils.ObtenerPaises()).Single(p => p.NombrePais == "Uruguay");
            Departamento canelones = (await utils.ObtenerDepartamentos(uruguay.IdPais)).Single(d => d.NombreDepartamento == "Canelones");
            List<Localidad> localidades = await utils.ObtenerLocalidades(canelones.IdDepartamento);

            Assert.IsTrue(localidades.Any(l => l.NombreLocalidad == "Pando"));
        }

        [TestMethod]
        [DoNotParallelize]
        public void SecretProvider_LeeDeLaConfiguracionYDetectaFaltantes()
        {
            Dictionary<string, string?> config = new() { [SecretProvider.TelegramTokenKey] = "abc", [SecretProvider.SpotifyClientIdKey] = " " };
            SecretProvider.Configure(k => config.GetValueOrDefault(k));
            try
            {
                Assert.AreEqual("abc", SecretProvider.Get(SecretProvider.TelegramTokenKey));
                Assert.IsNull(SecretProvider.Get(SecretProvider.SpotifyClientIdKey));
                Assert.IsFalse(SecretProvider.IsConfigured(SecretProvider.ConnectionStringKey));
                Assert.ThrowsException<InvalidOperationException>(() => SecretProvider.GetRequired(SecretProvider.ConnectionStringKey));
            }
            finally
            {
                SecretProvider.Configure(_ => null);
            }
        }
    }
}
