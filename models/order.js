const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    customerName: {
        type: String,
        required: true
    },
    orderId: {
    type: String,
    default: () => "ORD" + Date.now()
    },
    phone: {
        type: String,
        required: true
    },
    email: String,
    address: {
        type: String,
        required: true
    },
    city: String,
    state: String,
    pincode: String,

    carName: {
        type: String,
        required: true
    },

    price: {
        type: Number,
        required: true
    },

    paymentMethod: {
        type: String,
        required: true
    },

    orderDate: {
        type: Date,
        default: Date.now
    },

    status: {
        type: String,
        default: "Processing"
    },

    userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
}
});

module.exports = mongoose.model("Order", orderSchema);