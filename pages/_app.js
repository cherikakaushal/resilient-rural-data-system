import '../styles/globals.css'
/**
 * pages/_app.js
 * Next.js custom App — global CSS injection point.
 */
import "../styles/globals.css";

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
