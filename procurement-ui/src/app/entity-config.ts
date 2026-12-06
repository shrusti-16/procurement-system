import { Column } from './shared/data-table.component';

export type FieldType = 'text' | 'textarea' | 'number' | 'date' | 'select' | 'lookup' | 'checkbox';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  maxLength?: number;
  min?: number;
  email?: boolean;
  pattern?: string;
  patternMessage?: string;
  options?: string[];
  lookup?: { resource: string; idKey: string; labelKey: string };
}

export interface EntityConfig {
  resource: string;
  title: string;
  singular: string;
  basePath: string;
  idKey: string;
  columns: Column[];
  fields: Field[];
  statuses?: string[];
  mapRow?: (row: any) => any;
}

const SUPPLIER_STATUS = ['ACTIVE', 'INACTIVE'];
const REQ_STATUS = ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED', 'CLOSED'];
const QUOTE_STATUS = ['RECEIVED', 'ACCEPTED', 'REJECTED'];
const PO_STATUS = ['CREATED', 'DELIVERED', 'CANCELLED'];

export const ENTITIES: Record<string, EntityConfig> = {
  suppliers: {
    resource: 'suppliers',
    title: 'Suppliers',
    singular: 'Supplier',
    basePath: '/suppliers',
    idKey: 'supplierId',
    statuses: SUPPLIER_STATUS,
    columns: [
      { key: 'supplierCode', label: 'Code' },
      { key: 'companyName', label: 'Company' },
      { key: 'contactPerson', label: 'Contact' },
      { key: 'city', label: 'City' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'supplierCode', label: 'Supplier Code', type: 'text', required: true, maxLength: 20 },
      { key: 'companyName', label: 'Company Name', type: 'text', required: true, maxLength: 100 },
      { key: 'contactPerson', label: 'Contact Person', type: 'text', maxLength: 100 },
      { key: 'email', label: 'Email', type: 'text', email: true },
      {
        key: 'phone', label: 'Phone', type: 'text',
        pattern: '^[0-9+\\- ]{7,15}$',
        patternMessage: 'Enter 7 to 15 digits (+, - and spaces allowed)',
      },
      { key: 'address', label: 'Address', type: 'text' },
      { key: 'city', label: 'City', type: 'text' },
      { key: 'status', label: 'Status', type: 'select', required: true, options: SUPPLIER_STATUS },
    ],
  },
  products: {
    resource: 'products',
    title: 'Products',
    singular: 'Product',
    basePath: '/products',
    idKey: 'productId',
    mapRow: (r) => ({ ...r, state: r.active ? 'ACTIVE' : 'INACTIVE' }),
    columns: [
      { key: 'sku', label: 'SKU' },
      { key: 'productName', label: 'Product' },
      { key: 'unit', label: 'Unit' },
      { key: 'standardPrice', label: 'Standard Price', money: true },
      { key: 'state', label: 'State', badge: true },
    ],
    fields: [
      { key: 'sku', label: 'SKU', type: 'text', required: true, maxLength: 30 },
      { key: 'productName', label: 'Product Name', type: 'text', required: true, maxLength: 100 },
      { key: 'description', label: 'Description', type: 'textarea', maxLength: 255 },
      { key: 'unit', label: 'Unit', type: 'select', required: true, options: ['KG', 'PCS', 'LTR', 'BOX', 'MTR'] },
      { key: 'standardPrice', label: 'Standard Price', type: 'number', required: true, min: 0 },
      { key: 'active', label: 'Active', type: 'checkbox' },
    ],
  },
  requisitions: {
    resource: 'requisitions',
    title: 'Purchase Requisitions',
    singular: 'Requisition',
    basePath: '/requisitions',
    idKey: 'requisitionId',
    statuses: REQ_STATUS,
    columns: [
      { key: 'requestNumber', label: 'Request No.' },
      { key: 'department', label: 'Department' },
      { key: 'product.productName', label: 'Product' },
      { key: 'quantity', label: 'Qty' },
      { key: 'requiredDate', label: 'Required By' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'requestNumber', label: 'Request Number', type: 'text', required: true, maxLength: 30 },
      { key: 'requestDate', label: 'Request Date', type: 'date', required: true },
      { key: 'department', label: 'Department', type: 'text', required: true, maxLength: 50 },
      { key: 'requestedBy', label: 'Requested By', type: 'text', required: true, maxLength: 100 },
      { key: 'requiredDate', label: 'Required Date', type: 'date', required: true },
      {
        key: 'product', label: 'Product', type: 'lookup', required: true,
        lookup: { resource: 'products', idKey: 'productId', labelKey: 'productName' },
      },
      { key: 'quantity', label: 'Quantity', type: 'number', required: true, min: 1 },
      { key: 'estimatedPrice', label: 'Estimated Price', type: 'number', min: 0 },
      { key: 'status', label: 'Status', type: 'select', required: true, options: REQ_STATUS },
      { key: 'remarks', label: 'Remarks', type: 'textarea', maxLength: 255 },
    ],
  },
  quotations: {
    resource: 'quotations',
    title: 'Quotations',
    singular: 'Quotation',
    basePath: '/quotations',
    idKey: 'quotationId',
    statuses: QUOTE_STATUS,
    columns: [
      { key: 'quotationNumber', label: 'Quotation No.' },
      { key: 'supplier.companyName', label: 'Supplier' },
      { key: 'requisition.requestNumber', label: 'Requisition' },
      { key: 'quotedAmount', label: 'Amount', money: true },
      { key: 'deliveryDays', label: 'Delivery Days' },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'quotationNumber', label: 'Quotation Number', type: 'text', required: true, maxLength: 30 },
      {
        key: 'supplier', label: 'Supplier', type: 'lookup', required: true,
        lookup: { resource: 'suppliers', idKey: 'supplierId', labelKey: 'companyName' },
      },
      {
        key: 'requisition', label: 'Requisition', type: 'lookup', required: true,
        lookup: { resource: 'requisitions', idKey: 'requisitionId', labelKey: 'requestNumber' },
      },
      { key: 'quotationDate', label: 'Quotation Date', type: 'date', required: true },
      { key: 'validityDate', label: 'Validity Date', type: 'date' },
      { key: 'quotedAmount', label: 'Quoted Amount', type: 'number', required: true, min: 0.01 },
      { key: 'deliveryDays', label: 'Delivery Days', type: 'number', min: 0 },
      { key: 'status', label: 'Status', type: 'select', required: true, options: QUOTE_STATUS },
    ],
  },
  'purchase-orders': {
    resource: 'purchase-orders',
    title: 'Purchase Orders',
    singular: 'Purchase Order',
    basePath: '/purchase-orders',
    idKey: 'purchaseOrderId',
    statuses: PO_STATUS,
    columns: [
      { key: 'poNumber', label: 'PO No.' },
      { key: 'supplier.companyName', label: 'Supplier' },
      { key: 'requisition.requestNumber', label: 'Requisition' },
      { key: 'expectedDeliveryDate', label: 'Expected Delivery' },
      { key: 'totalAmount', label: 'Total', money: true },
      { key: 'status', label: 'Status', badge: true },
    ],
    fields: [
      { key: 'poNumber', label: 'PO Number', type: 'text', required: true, maxLength: 30 },
      {
        key: 'supplier', label: 'Supplier', type: 'lookup', required: true,
        lookup: { resource: 'suppliers', idKey: 'supplierId', labelKey: 'companyName' },
      },
      {
        key: 'requisition', label: 'Requisition', type: 'lookup', required: true,
        lookup: { resource: 'requisitions', idKey: 'requisitionId', labelKey: 'requestNumber' },
      },
      { key: 'orderDate', label: 'Order Date', type: 'date', required: true },
      { key: 'expectedDeliveryDate', label: 'Expected Delivery Date', type: 'date', required: true },
      { key: 'totalAmount', label: 'Total Amount', type: 'number', required: true, min: 0.01 },
      { key: 'status', label: 'Status', type: 'select', required: true, options: PO_STATUS },
    ],
  },
};