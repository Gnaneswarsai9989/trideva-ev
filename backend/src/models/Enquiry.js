import mongoose from "mongoose";

export const ENQUIRY_STATUSES = ["new", "contacted", "qualified", "converted", "closed"];
export const ENQUIRY_TYPES = ["product", "dealership", "test-ride", "general", "b2b", "battery"];

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, maxlength: 1000 },
    author: { type: String },
  },
  { timestamps: true }
);

const enquirySchema = new mongoose.Schema(
  {
    type: { type: String, enum: ENQUIRY_TYPES, default: "general", index: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    productName: { type: String, default: "" },
    color: { type: String, default: "", trim: true, maxlength: 60 },
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    dealershipName: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    address: { type: String, default: "", maxlength: 500 },
    message: { type: String, default: "", maxlength: 2000 },
    status: { type: String, enum: ENQUIRY_STATUSES, default: "new", index: true },
    notes: [noteSchema],
    source: { type: String, default: "website" },
  },
  { timestamps: true }
);

enquirySchema.index({ createdAt: -1 });

enquirySchema.set("toJSON", {
  virtuals: true,
  transform: (_doc, ret) => {
    delete ret.__v;
    return ret;
  },
});

export const Enquiry = mongoose.model("Enquiry", enquirySchema);
