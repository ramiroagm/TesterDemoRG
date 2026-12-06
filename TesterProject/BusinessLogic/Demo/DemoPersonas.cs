using TesterProject.BusinessEntities.InfoCredito;
using TesterProject.BusinessLogic.Interfaces.InfoCredito;

namespace TesterProject.BusinessLogic.Demo
{
    public class DemoPersonas(DemoDataStore store) : IPersonas
    {
        public Task<bool> CrearPersona(InfoCreditoPersona persona)
        {
            lock (store.Lock)
            {
                if (persona.Documento <= 0
                    || store.Personas.Count >= DemoDataStore.MaxPersonas
                    || store.Personas.Any(p => p.Documento == persona.Documento))
                {
                    return Task.FromResult(false);
                }

                persona.IdPersona = persona.Documento;
                store.Personas.Add(persona);
                return Task.FromResult(true);
            }
        }

        public Task<List<InfoCreditoPersona>> ObtenerPersonas(int? documento = null)
        {
            lock (store.Lock)
            {
                List<InfoCreditoPersona> personas = store.Personas
                    .Where(p => documento == null || p.Documento == documento)
                    .ToList();
                return Task.FromResult(personas);
            }
        }
    }
}
