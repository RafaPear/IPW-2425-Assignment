import passport from "passport";
import LocalStrategy from "passport-local";
import expressSession from "express-session";

export default function configurePassport(app, services, secret) {
    // Session setup
    app.use(
        expressSession({
            secret: `${secret}`,
            resave: true,
            saveUninitialized: true,
            cookie: {
                maxAge: 1000 * 24 * 60 * 60, // Cookie that lasts 1 day.
            },
        })
    );

    app.use(passport.initialize());
    app.use(passport.session());

    passport.serializeUser((user, done) => done(null, user));
    passport.deserializeUser((user, done) => done(null, user));

    // Local Strategy for token-based authentication
    passport.use(new LocalStrategy({
        passwordField: 'token'
    }, async (username, token, done) => {
        try {
            const userExists = await services.authUser(token);
            if (userExists) {
                return done(null, { username: username, token: token });
            } else {
                return done(null, false, { message: 'Invalid token' });
            }
        } catch (err) {
            return done(null, false, { message: err.message });
        }
    }));

    // Middleware to make user available in templates
    app.use((req, res, next) => {
        res.locals.user = req.user;
        next();
    });
}