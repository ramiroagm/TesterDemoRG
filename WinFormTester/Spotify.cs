using TesterProject.BusinessLogic.Spotify;

namespace WinFormTester
{
    public partial class Spotify : Form
    {
        private readonly SpotifyConnector _connector = new();

        public Spotify()
        {
            InitializeComponent();
        }

        // Busca un ejemplo fijo y muestra los resultados. Requiere Spotify__ClientId y Spotify__ClientSecret como variables de entorno.
        private async void button1_Click(object sender, EventArgs e) => await Buscar("Jaime Roos");

        private async void button2_Click(object sender, EventArgs e) => await Buscar("No Te Va Gustar");

        private async Task Buscar(string texto)
        {
            if (!SpotifyConnector.IsConfigured)
            {
                rbSpotifyData.Text = "Spotify no está configurado (faltan Spotify__ClientId y Spotify__ClientSecret).";
                return;
            }

            try
            {
                List<SpotifyResultado> resultados = await _connector.BuscarAsync(texto);
                rbSpotifyData.Text = string.Join(Environment.NewLine, resultados.Select(r => $"[{r.Tipo}] {r.Nombre} - {r.Detalle}"));
            }
            catch (Exception ex)
            {
                rbSpotifyData.Text = $"Error: {ex.Message}";
            }
        }
    }
}
