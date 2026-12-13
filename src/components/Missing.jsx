import { Link } from 'react-router-dom';

export default function Missing({ heading }) {
  return (
    <section className="shell pt-10">
      <div className="panel px-5 py-12 text-center">
        <h1 className="text-3xl font-bold">{heading}</h1>
        <Link to="/" className="button button-primary mt-6">Back to Shop</Link>
      </div>
    </section>
  );
}
