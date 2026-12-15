import mongoose from 'mongoose';

export const OPERATIONS = ['venta', 'alquiler'];
export const PROPERTY_TYPES = [
  'casa',
  'departamento',
  'ph',
  'terreno',
  'local',
  'oficina',
  'campo',
  'cochera',
];
export const CURRENCIES = ['USD', 'ARS'];
export const AMENITIES = [
  'pileta',
  'jardin',
  'balcon',
  'parrilla',
  'seguridad',
  'ascensor',
  'aire_acondicionado',
  'amoblado',
  'apto_credito',
  'apto_profesional',
];

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'El título es obligatorio'],
      trim: true,
      minlength: [5, 'El título debe tener al menos 5 caracteres'],
      maxlength: [120, 'El título no puede superar 120 caracteres'],
    },
    description: {
      type: String,
      required: [true, 'La descripción es obligatoria'],
      trim: true,
      minlength: [20, 'La descripción debe tener al menos 20 caracteres'],
      maxlength: [2000, 'La descripción no puede superar 2000 caracteres'],
    },
    operation: {
      type: String,
      enum: OPERATIONS,
      default: 'venta',
    },
    propertyType: {
      type: String,
      enum: PROPERTY_TYPES,
      default: 'departamento',
    },
    currency: {
      type: String,
      enum: CURRENCIES,
      default: 'USD',
    },
    price: {
      type: Number,
      required: [true, 'El precio es obligatorio'],
      min: [0, 'El precio no puede ser negativo'],
      max: [1_000_000_000, 'Precio fuera de rango'],
    },
    expenses: {
      type: Number,
      min: [0, 'Las expensas no pueden ser negativas'],
      max: [1_000_000_000, 'Expensas fuera de rango'],
      default: 0,
    },
    bedrooms: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
    },
    bathrooms: {
      type: Number,
      required: true,
      min: 0,
      max: 50,
    },
    parking: {
      type: Number,
      min: 0,
      max: 50,
      default: 0,
    },
    area: {
      type: Number,
      min: 0,
      max: 100_000,
      default: 0,
    },
    location: {
      type: String,
      required: [true, 'La ubicación es obligatoria'],
      trim: true,
      minlength: [3, 'La ubicación debe tener al menos 3 caracteres'],
      maxlength: [120, 'La ubicación no puede superar 120 caracteres'],
    },
    address: {
      type: String,
      trim: true,
      maxlength: 160,
      default: '',
    },
    whatsapp: {
      type: String,
      trim: true,
      maxlength: 30,
      default: '',
    },
    amenities: {
      type: [{ type: String, enum: AMENITIES }],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    images: {
      type: [String],
      default: [],
      validate: {
        validator: (images) => images.length <= 10,
        message: 'Máximo 10 imágenes por propiedad',
      },
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

propertySchema.index({ createdAt: -1 });
propertySchema.index({ price: 1 });
propertySchema.index({ location: 1 });
propertySchema.index({ operation: 1, propertyType: 1 });
propertySchema.index({ featured: -1, createdAt: -1 });

propertySchema.set('toJSON', {
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model('Property', propertySchema);
