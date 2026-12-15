import Property from '../models/Property.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/ApiError.js';
import { serializeProperty } from '../utils/serializers.js';
import { buildPropertyFilter } from '../utils/propertyFilter.js';

export const canManageProperty = (property, user) =>
  Boolean(user) && (user.role === 'admin' || String(property.user?._id ?? property.user) === String(user.id));

const populateOwner = { path: 'user', select: 'username phone' };

export const getProperties = asyncHandler(async (req, res) => {
  const { page, limit, sort, ...filters } = req.validated.query;
  const filter = buildPropertyFilter(filters);
  const skip = (page - 1) * limit;

  const [items, total] = await Promise.all([
    Property.find(filter)
      .populate(populateOwner)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),
    Property.countDocuments(filter),
  ]);

  res.json({
    items: items.map(serializeProperty),
    total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  });
});

export const getMyProperties = asyncHandler(async (req, res) => {
  const items = await Property.find({ user: req.user.id })
    .populate(populateOwner)
    .sort('-createdAt')
    .lean();

  res.json({ items: items.map(serializeProperty), total: items.length });
});

export const getPropertyById = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.validated.params.id)
    .populate(populateOwner)
    .lean();

  if (!property) throw ApiError.notFound('Propiedad no encontrada');
  res.json(serializeProperty(property));
});

export const createProperty = asyncHandler(async (req, res) => {
  const property = await Property.create({ ...req.validated.body, user: req.user.id });
  await property.populate(populateOwner);

  res.status(201).json(serializeProperty(property));
});

export const updateProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.validated.params.id);
  if (!property) throw ApiError.notFound('Propiedad no encontrada');

  if (!canManageProperty(property, req.user)) {
    throw ApiError.forbidden('Solo podés editar propiedades propias');
  }

  Object.assign(property, req.validated.body);
  await property.save();
  await property.populate(populateOwner);

  res.json(serializeProperty(property));
});

export const deleteProperty = asyncHandler(async (req, res) => {
  const property = await Property.findById(req.validated.params.id);
  if (!property) throw ApiError.notFound('Propiedad no encontrada');

  if (!canManageProperty(property, req.user)) {
    throw ApiError.forbidden('Solo podés eliminar propiedades propias');
  }

  await property.deleteOne();
  res.status(204).send();
});
