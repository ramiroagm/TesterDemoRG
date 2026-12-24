namespace TesterBlazor.Components.Layout
{
    /// <summary>
    /// Datos estructurados (schema.org, JSON-LD) para que Google entienda el sitio y el CV.
    /// </summary>
    public static class StructuredData
    {
        public const string Organization = """
        {
          "@context": "https://schema.org",
          "@type": "ProfessionalService",
          "name": "Memito Software",
          "description": "Desarrollo de sistemas a medida e integrados para empresas, con tecnologías Microsoft: sitios y aplicaciones web, apps móviles y de escritorio, APIs, herramientas internas, publicación y soporte.",
          "url": "https://www.memitosoftware.com.uy/",
          "logo": "https://www.memitosoftware.com.uy/apple-touch-icon.png",
          "image": "https://www.memitosoftware.com.uy/img/og-image.jpg",
          "email": "contacto@memitosoftware.com.uy",
          "telephone": "+598 99 113 906",
          "address": { "@type": "PostalAddress", "addressLocality": "Montevideo", "addressCountry": "UY" },
          "areaServed": "UY",
          "founder": { "@type": "Person", "name": "Ramiro Gallo", "url": "https://www.memitosoftware.com.uy/cv" },
          "sameAs": [ "https://www.linkedin.com/in/ramiroagm/", "https://github.com/ramiroagm" ]
        }
        """;

        public const string CvProfile = """
        {
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          "url": "https://www.memitosoftware.com.uy/cv",
          "mainEntity": {
            "@type": "Person",
            "name": "Ramiro Gallo",
            "jobTitle": "Desarrollador full stack .NET",
            "description": "Desarrollador full stack .NET y fundador de Memito Software. Sistemas a medida e integrados con tecnologías Microsoft.",
            "url": "https://www.memitosoftware.com.uy/cv",
            "image": "https://www.memitosoftware.com.uy/apple-touch-icon.png",
            "email": "contacto@memitosoftware.com.uy",
            "address": { "@type": "PostalAddress", "addressLocality": "Montevideo", "addressCountry": "UY" },
            "worksFor": { "@type": "Organization", "name": "Memito Software", "url": "https://www.memitosoftware.com.uy/" },
            "alumniOf": { "@type": "EducationalOrganization", "name": "BIOS" },
            "knowsLanguage": [ "es", "en" ],
            "knowsAbout": [ "C#", ".NET", "ASP.NET Core", "Blazor", ".NET MAUI", "WinUI 3", "SQL Server", "Oracle", "Web API", "GitHub Actions", "Windows Server", "IIS", "Integración de sistemas" ],
            "sameAs": [ "https://www.linkedin.com/in/ramiroagm/", "https://github.com/ramiroagm" ]
          }
        }
        """;
    }
}
