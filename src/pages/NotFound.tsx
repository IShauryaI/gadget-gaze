import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="page py-16">
    <h1 className="text-3xl font-bold">This page does not exist</h1>
    <Link to="/" className="button-main mt-6">See all phones</Link>
  </div>
);

export default NotFound;
