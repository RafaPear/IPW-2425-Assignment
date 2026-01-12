import passport from "passport";
import LocalStrategy from "passport-local";
import expressSession from "express-session";

// Constants
const ONE_DAY_IN_MS = 1000 * 60 * 60 * 24;

export default function configurePassport(app, services) {
    // Session setup
    app.use(
        expressSession({
            secret: 'foccacia-session-secret',
            resave: true,
            saveUninitialized: true,
            cookie: {
                maxAge: ONE_DAY_IN_MS, // Cookie that lasts 1 day
            },
        })
    );

    app.use(passport.initialize());
    app.use(passport.session());

    passport.serializeUser((user, done) => done(null, user.token));
    passport.deserializeUser(async (token, done) => {
        try {
            const user = await services.getUserByToken(token);
            if (user) {
                 return done(null, { username: user.username, token: user.token });
            }
            return done(null, false);
        } catch (err) {
            return done(null, false);
        }
    });

    // Local Strategy for username/password authentication
    passport.use(new LocalStrategy({
        usernameField: 'username',
        passwordField: 'password'
    }, async (username, password, done) => {
        try {
            const user = await services.verifyUser(username, password);
            if (user) {
                // Ensure we return the essential user info
                return done(null, { username: user.username, token: user.token });
            } else {
                return done(null, false, { message: 'Invalid username or password' });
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