CREATE PROCEDURE [dbo].[InfoCredito_QuitarPersonaNucleo]
    @ID_NUCLEO INT,
    @DOCUMENTO INT
AS
BEGIN
    SET ANSI_NULLS ON;
    SET QUOTED_IDENTIFIER ON;

    -- Baja lógica: se marca inactiva la relación persona-núcleo.
    UPDATE pn
    SET pn.[ACTIVO] = 0
    FROM [dbo].[InfoCredito_PersonasNucleo] pn
    INNER JOIN [dbo].[InfoCredito_Personas] p ON p.[ID_PERSONA] = pn.[ID_PERSONA]
    WHERE pn.[ID_NUCLEO] = @ID_NUCLEO
      AND p.[DOCUMENTO] = @DOCUMENTO
      AND pn.[ACTIVO] = 1;
END;
GO
