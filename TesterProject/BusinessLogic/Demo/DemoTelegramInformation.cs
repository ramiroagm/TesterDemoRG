using Telegram.Bot.Types;
using TesterProject.BusinessEntities.Telegram;
using TesterProject.BusinessEntities.Utils;
using TesterProject.BusinessLogic.Interfaces.Telegram;

namespace TesterProject.BusinessLogic.Demo
{
    /// <summary>Historial de mensajes de Telegram en memoria (reemplaza a la tabla Telegram_MessageLog).</summary>
    public class DemoTelegramInformation(DemoDataStore store) : ITelegramDatabaseInformation
    {
        public void InsertInformation(TelegramResult result)
        {
            lock (store.Lock)
            {
                if (store.MensajesTelegram.Count >= DemoDataStore.MaxMensajesTelegram)
                {
                    store.MensajesTelegram.RemoveAt(0);
                }

                store.MensajesTelegram.Add(result);
            }
        }

        public Task<IEnumerable<TelegramResult>> GetInformation(long? ChatId, string? UserName, DateTime? MsgSentTime)
        {
            string? usuario = UserName?.TrimStart('@');
            lock (store.Lock)
            {
                IEnumerable<TelegramResult> mensajes = store.MensajesTelegram
                    .Where(m => ChatId == null || m.ChatId == ChatId)
                    .Where(m => string.IsNullOrEmpty(usuario) || string.Equals(m.UserName, usuario, StringComparison.OrdinalIgnoreCase))
                    .Where(m => MsgSentTime == null || m.MsgSentTime.Date == MsgSentTime.Value.Date)
                    .OrderByDescending(m => m.MsgSentTime)
                    .ToList();
                return Task.FromResult(mensajes);
            }
        }

        public async Task<TelegramResult> GetSingleInformation(CallbackQuery query)
        {
            IEnumerable<TelegramResult> mensajes = await GetInformation(query.From.Id, null, null);
            string texto = $"Mensajes de {query.From.Username ?? "[usuario sin nombre]"}:{Environment.NewLine}";
            foreach (TelegramResult mensaje in mensajes.Reverse())
            {
                texto += $"Mensaje {mensaje.Message} [{mensaje.MsgSentTime}]{Environment.NewLine}";
            }

            return new TelegramResult
            {
                UserName = query.From.Username,
                ChatId = query.From.Id,
                Message = texto,
                MsgSentTime = DateTime.Now,
                MsgTypeId = (int)TypeEnum.CORRECT_RESPONSE,
                RequestMediaType = (int)RequestMediaType.TEXT
            };
        }
    }
}
