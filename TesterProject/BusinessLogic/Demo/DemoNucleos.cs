using TesterProject.BusinessEntities.InfoCredito;
using TesterProject.BusinessLogic.Interfaces.InfoCredito;

namespace TesterProject.BusinessLogic.Demo
{
    public class DemoNucleos(DemoDataStore store) : INucleos
    {
        public Task<bool> CrearNucleo(InfoCreditoNucleo nucleo)
        {
            lock (store.Lock)
            {
                if (store.Nucleos.Count >= DemoDataStore.MaxNucleos || nucleo.Personas.Count == 0)
                {
                    return Task.FromResult(false);
                }

                // Solo se aceptan personas que existan y sin repetir.
                List<InfoCreditoPersona> personas = [];
                foreach (int documento in nucleo.Personas.Select(p => p.Documento).Distinct())
                {
                    InfoCreditoPersona? persona = store.Personas.FirstOrDefault(p => p.Documento == documento);
                    if (persona == null)
                    {
                        return Task.FromResult(false);
                    }

                    personas.Add(persona);
                }

                var relacion = store.Relaciones.FirstOrDefault(r => r.IdRelacion == nucleo.Relacion.IdRelacion);
                if (relacion == null)
                {
                    return Task.FromResult(false);
                }

                nucleo.IdNucleo = store.SiguienteIdNucleo++;
                store.Nucleos.Add(new InfoCreditoNucleo { IdNucleo = nucleo.IdNucleo, Relacion = relacion, Personas = personas });
                return Task.FromResult(true);
            }
        }

        public Task<List<InfoCreditoPersona>> ObtenerPersonasPorNucleo(int? idNucleo = null, int? documento = null)
        {
            lock (store.Lock)
            {
                List<InfoCreditoPersona> personas = Filtrar(idNucleo, documento)
                    .SelectMany(n => n.Personas)
                    .DistinctBy(p => p.Documento)
                    .ToList();
                return Task.FromResult(personas);
            }
        }

        public Task<List<InfoCreditoNucleo>> ObtenerNucleos(int? idNucleo = null, int? documento = null)
        {
            lock (store.Lock)
            {
                // Se devuelven copias para que la pantalla no altere los datos compartidos.
                List<InfoCreditoNucleo> nucleos = Filtrar(idNucleo, documento)
                    .Select(n => new InfoCreditoNucleo { IdNucleo = n.IdNucleo, Relacion = n.Relacion, Personas = [.. n.Personas] })
                    .ToList();
                return Task.FromResult(nucleos);
            }
        }

        public Task<bool> QuitarPersonaNucleo(int idNucleo, int documento)
        {
            lock (store.Lock)
            {
                InfoCreditoNucleo? nucleo = store.Nucleos.FirstOrDefault(n => n.IdNucleo == idNucleo);
                int quitadas = nucleo?.Personas.RemoveAll(p => p.Documento == documento) ?? 0;
                return Task.FromResult(quitadas > 0);
            }
        }

        private IEnumerable<InfoCreditoNucleo> Filtrar(int? idNucleo, int? documento)
        {
            return store.Nucleos.Where(n =>
                (idNucleo == null || n.IdNucleo == idNucleo) &&
                (documento == null || n.Personas.Any(p => p.Documento == documento)));
        }
    }
}
