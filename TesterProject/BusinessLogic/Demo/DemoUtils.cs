using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.Interfaces.Utils;

namespace TesterProject.BusinessLogic.Demo
{
    public class DemoUtils(DemoDataStore store) : IUtils
    {
        public Task<List<Pais>> ObtenerPaises() => Task.FromResult(store.Paises.ToList());

        public Task<List<Departamento>> ObtenerDepartamentos(int idPais) =>
            Task.FromResult(store.Departamentos.Where(d => d.Pais?.IdPais == idPais).ToList());

        public Task<List<Localidad>> ObtenerLocalidades(int idDepartamento) =>
            Task.FromResult(store.Localidades.Where(l => l.Departamento?.IdDepartamento == idDepartamento).ToList());

        public Task<List<Relacion>> ObtenerRelaciones() => Task.FromResult(store.Relaciones.ToList());

        /// <summary>
        /// En modo demo el reporte queda en memoria (solo título y texto; los adjuntos no se guardan).
        /// Devuelve el id del reporte, o -10 si no se pudo guardar.
        /// </summary>
        public Task<int> CrearBug(Bug reporte)
        {
            if (string.IsNullOrWhiteSpace(reporte.Titulo))
            {
                return Task.FromResult(-10);
            }

            lock (store.Lock)
            {
                if (store.Bugs.Count >= DemoDataStore.MaxBugs)
                {
                    store.Bugs.RemoveAt(0);
                }

                store.Bugs.Add(new Bug { Titulo = reporte.Titulo, Mensaje = reporte.Mensaje });
                return Task.FromResult(store.Bugs.Count);
            }
        }
    }
}
