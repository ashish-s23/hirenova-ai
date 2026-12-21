const Footer = () => {

    return (
        <footer className="mt-auto bg-slate-950 py-8
            text-center text-slate-300">

            <h2 className="mb-2 text-xl font-bold text-white">
                HireNova AI
            </h2>

            <p>Connecting talent with opportunities.</p>

            <p className="mt-4 text-sm">
                © {new Date().getFullYear()} HireNova AI.
                All rights reserved.
            </p>

        </footer>
    );
};

export default Footer;