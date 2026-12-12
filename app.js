const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const session = require("express-session");
const bcrypt = require("bcrypt");

const Order = require("./models/order");
const User = require("./models/User");

const app = express();

// ================= VIEW ENGINE =================
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// ================= MIDDLEWARE =================
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.use(session({
    secret: "redline_secret_key",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 // 1 day
    }
}));

// Make the logged-in user available in every view as `user`
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    next();
});

// Require login for protected routes - remembers where the user was
// headed so they can be sent straight back after logging in.
function requireLogin(req, res, next) {
    if (!req.session.user) {
        const redirectTo = encodeURIComponent(req.originalUrl);
        return res.redirect(`/login?redirect=${redirectTo}`);
    }
    next();
}

// Only allow redirecting back to a relative, same-site path - never an
// absolute URL - so this can't be used as an open redirect.
function safeRedirectPath(path) {
    if (typeof path === "string" && path.startsWith("/") && !path.startsWith("//")) {
        return path;
    }
    return "/";
}

// ================= CAR INVENTORY (demo data) =================
const cars = [
    {
        make: "BMW", model: "3 Series", year: 2024, price: 8500000,
        bodyType: "Sedan", fuelType: "Petrol", km: 12000,
        location: "Mumbai", seller: "REDLINE Motors",
        image: "/images/cars/bmw-3-series.jpg"
    },
    {
        make: "Ford", model: "Mustang GT", year: 2023, price: 7500000,
        bodyType: "Coupe", fuelType: "Petrol", km: 9000,
        location: "Pune", seller: "Ford Premium",
        image: "/images/cars/ford-mustang-gt.jpg"
    },
    {
        make: "Honda", model: "City ZX", year: 2022, price: 1200000,
        bodyType: "Sedan", fuelType: "Petrol", km: 25000,
        location: "Chennai", seller: "Honda Cars",
        image: "/images/cars/honda-city-zx.jpg"
    },
    {
        make: "Kia", model: "Seltos HTX", year: 2023, price: 1800000,
        bodyType: "SUV", fuelType: "Diesel", km: 15000,
        location: "Bangalore", seller: "Kia Motors",
        image: "/images/cars/kia-seltos-htx.jpg"
    },
    {
        make: "Mahindra", model: "Thar LX", year: 2024, price: 2200000,
        bodyType: "SUV", fuelType: "Diesel", km: 8000,
        location: "Delhi", seller: "Mahindra",
        image: "/images/cars/mahindra-thar-lx.jpg"
    },
    {
        make: "Maruti Suzuki", model: "Swift VXI", year: 2022, price: 800000,
        bodyType: "Hatchback", fuelType: "Petrol", km: 30000,
        location: "Mumbai", seller: "Maruti Suzuki",
        image: "/images/cars/maruti-suzuki-swift-vxi.jpg"
    },
    {
        make: "Tata", model: "Nexon EV", year: 2023, price: 1700000,
        bodyType: "SUV", fuelType: "Electric", km: 10000,
        location: "Pune", seller: "Tata Motors",
        image: "/images/cars/tata-nexon-ev.jpg"
    },
    {
        make: "Toyota", model: "Camry Hybrid", year: 2024, price: 4500000,
        bodyType: "Sedan", fuelType: "Hybrid", km: 7000,
        location: "Mumbai", seller: "Toyota",
        image: "/images/cars/toyota-camry-hybrid.jpg"
    },
    {
        make: "Volkswagen", model: "Beetle Cabrio", year: 2021, price: 3000000,
        bodyType: "Convertible", fuelType: "Petrol", km: 20000,
        location: "Goa", seller: "Volkswagen",
        image: "/images/cars/volkswagen-beetle-cabrio.jpg"
    },
    {
        make: "Mahindra", model: "Thar Roxx", year: 2024, price: 1950000,
        bodyType: "SUV", fuelType: "Diesel", km: 5000,
        location: "Chennai", seller: "Mahindra",
        image: "/images/cars/exterior-image-166.jpg"
    }
];

// ================= MONGODB CONNECTION =================
mongoose.connect("mongodb://127.0.0.1:27017/redlineDB")
    .then(() => console.log("✅ MongoDB Connected"))
    .catch(err => console.log("❌ MongoDB connection error:", err));

// ================= HOME =================
app.get("/", (req, res) => {
    const maxCarPrice = Math.max(...cars.map(c => c.price));
    res.render("index", { cars, maxCarPrice });
});

// ================= SIGNUP =================
app.get("/signup", (req, res) => {
    res.render("signup", { error: null, redirect: req.query.redirect || "" });
});

app.post("/signup", async (req, res) => {
    const redirectTo = safeRedirectPath(req.body.redirect);

    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.render("signup", { error: "Email already exists", redirect: redirectTo });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword
        });

        req.session.user = {
            id: newUser._id,
            name: newUser.name,
            email: newUser.email
        };

        res.redirect(redirectTo);

    } catch (err) {
        console.log(err);
        res.render("signup", { error: "Something went wrong. Please try again.", redirect: redirectTo });
    }
});

// ================= LOGIN =================
app.get("/login", (req, res) => {
    res.render("login", { error: null, redirect: req.query.redirect || "" });
});

app.post("/login", async (req, res) => {
    const redirectTo = safeRedirectPath(req.body.redirect);

    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.render("login", { error: "User not found", redirect: redirectTo });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
            return res.render("login", { error: "Incorrect password", redirect: redirectTo });
        }

        req.session.user = {
            id: user._id,
            name: user.name,
            email: user.email
        };

        res.redirect(redirectTo);

    } catch (err) {
        console.log(err);
        res.render("login", { error: "Something went wrong. Please try again.", redirect: redirectTo });
    }
});

// ================= LOGOUT =================
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
});

// ================= CHECKOUT =================
// Shown after a user picks a car - expects ?carName=...&price=...
app.get("/checkout", requireLogin, (req, res) => {
    const { carName, price } = req.query;

    if (!carName || !price) {
        return res.redirect("/");
    }

    res.render("checkout", {
        carName,
        price,
        user: req.session.user
    });
});

app.post("/checkout", requireLogin, async (req, res) => {
    try {
        const {
            carName, price, customerName, email,
            pincode, address, city, state, paymentMethod
        } = req.body;

        await Order.create({
            customerName,
            phone: req.body.phone,
            email,
            address,
            city,
            state,
            pincode,
            carName,
            price,
            paymentMethod,
            userId: req.session.user.id
        });

        res.redirect("/success");

    } catch (err) {
        console.log(err);
        res.redirect("/checkout?carName=" + encodeURIComponent(req.body.carName || "") + "&price=" + (req.body.price || ""));
    }
});

// ================= SUCCESS =================
app.get("/success", requireLogin, (req, res) => {
    res.render("success");
});

// ================= ORDERS =================
app.get("/orders", requireLogin, async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.session.user.id }).sort({ orderDate: -1 });
        res.render("orders", { orders });
    } catch (err) {
        console.log(err);
        res.render("orders", { orders: [] });
    }
});

app.post("/cancel-order/:id", requireLogin, async (req, res) => {
    try {
        await Order.deleteOne({ _id: req.params.id, userId: req.session.user.id });
    } catch (err) {
        console.log(err);
    }
    res.redirect("/orders");
});

// ================= START SERVER =================
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚗 REDLINE server running on http://localhost:${PORT}`);
});
