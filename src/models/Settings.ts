import mongoose, { Schema, model, models } from 'mongoose';

const SettingsSchema = new Schema(
  {
    shopName: {
      type: String,
      required: true,
      default: 'SweetSite',
    },
    welcomeMessage: {
      type: String,
      default: 'Feito com amor e dedicação 🍫✨',
    },
    whatsappNumber: {
      type: String,
      required: true,
      default: '',
    },
    whatsappMessage: {
      type: String,
      default: `🎂 *Novo Pedido — {{shopName}}*

👤 *Cliente:* {{cliente}}
📅 *Data:* {{data}}

🛒 *Itens:*
{{itens}}

💰 *Total: {{total}}*

📝 *Observações:* {{observacoes}}`,
    },
    primaryColor: {
      type: String,
      default: '#D4856A',
    },
    logoUrl: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const Settings = models.Settings || model('Settings', SettingsSchema);
export default Settings;
