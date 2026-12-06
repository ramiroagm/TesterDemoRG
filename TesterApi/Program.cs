var builder = WebApplication.CreateBuilder(args);

// Secretos y cadena de conexión desde la configuración (appsettings, user-secrets o variables de entorno).
TesterProject.BusinessLogic.Configuracion.SecretProvider.Configure(key => builder.Configuration[key]);

// Add services to the container.

builder.Services.AddControllers();
// Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
builder.Services.AddOpenApi();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}
app.UseHttpsRedirection();
app.UseAuthorization();
app.MapControllers();
app.Run();
