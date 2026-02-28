import { Link } from 'react-router-dom';
import { Github, Twitter, Mail, Heart } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative bg-slate-900 text-slate-400 overflow-hidden">
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz48c3ZnIHZpZXdCb3g9IjAgMCAyMDAgMjAwIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjxyZWN0IHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiBmaWxsPSJ1cmwoI3ByaW1hcnkpIi8+PGRlZnM+PGxpbmVhckdyYWRpZW50IGlkPSJwcmltYXJ5IiB4MT0iMCUiIHkxPSIwJSIgeDI9IjEwMCUiIHkyPSIxMDAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMEVBNUU5O3N0b3Atb3BhY2l0eToxIi8+PHN0b3Agb2Zmc2V0PSI1MCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMzQjgyRjY7c3RvcC1vcGFjaXR5OjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMxRDRFRDg7c3RvcC1vcGFjaXR5OjEiLz48L2xpbmVhckdyYWRpZW50PjxsaW5lYXJHcmFkaWVudCBpZD0ic2Vjb25kYXJ5IiB4MT0iMCUiIHkxPSIxMDAlIiB4Mj0iMTAwJSIgeTI9IjAlIj48c3RvcCBvZmZzZXQ9IjAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDZCNkQ0O3N0b3Atb3BhY2l0eToxIi8+PHN0b3Agb2Zmc2V0PSIxMDAlIiBzdHlsZT0ic3RvcC1jb2xvcjojMDI4NEM3O3N0b3Atb3BhY2l0eToxIi8+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgaWQ9ImFjY2VudCIgeDE9IjAlIiB5MT0iMCUiIHgyPSIwJSIgeTI9IjEwMCUiPjxzdG9wIG9mZnNldD0iMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiM2MEE1RkE7c3RvcC1vcGFjaXR5OjEiLz48c3RvcCBvZmZzZXQ9IjEwMCUiIHN0eWxlPSJzdG9wLWNvbG9yOiMyNTYzRUI7c3RvcC1vcGFjaXR5OjEiLz48L2xpbmVhckdyYWRpZW50PjxmaWx0ZXIgaWQ9Imdsb3ciPjxmZUdhdXNzaWFuQmx1ciBzdGREZXZpYXRpb249IjIiIHJlc3VsdD0iY29sb3JlZEJsdXIiLz48ZmVNZXJnZT48ZmVNZXJnZU5vZGUgaW49ImNvbG9yZWRCbHVyIi8+PGZlTWVyZ2VOb2RlIGluPSJTb3VyY2VHcmFwaGljIi8+PC9mZU1lcmdlPjwvZmlsdGVyPjxmaWx0ZXIgaWQ9InNoYWRvdyI+PGZlRHJvcFNoYWRvdyBkeD0iMCIgZHk9IjIiIHN0ZERldmlhdGlvbj0iMyIgZmxvb2Qtb3BhY2l0eT0iMC4zIi8+PC9maWx0ZXI+PC9kZWZzPjxjaXJjbGUgY3g9IjEwMCIgY3k9IjEwMCIgcj0iOTUiIGZpbGw9InVybCgjcHJpbWFyeSkiIG9wYWNpdHk9IjAuMDUiLz48Y2lyY2xlIGN4PSIxMDAiIGN5PSIxMDAiIHI9Ijc1IiBmaWxsPSJ1cmwoI3NlY29uZGFyeSkiIG9wYWNpdHk9IjAuMDgiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgxMDAsIDEwMCkiIGZpbHRlcj0idXJsKCNnbG93KSI+PGVsbGlwc2UgY3g9IjAiIGN5PSIwIiByeD0iNTUiIHJ5PSIyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI3ByaW1hcnkpIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuNCIgdHJhbnNmb3JtPSJyb3RhdGUoLTMwKSIvPjxlbGxpcHNlIGN4PSIwIiBjeT0iMCIgcng9IjU1IiByeT0iMjAiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNzZWNvbmRhcnkpIiBzdHJva2Utd2lkdGg9IjIiIG9wYWNpdHk9IjAuNCIgdHJhbnNmb3JtPSJyb3RhdGUoMzApIi8+PGVsbGlwc2UgY3g9IjAiIGN5PSIwIiByeD0iNTUiIHJ5PSIyMCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI2FjY2VudCkiIHN0cm9rZS13aWR0aD0iMiIgb3BhY2l0eT0iMC40IiB0cmFuc2Zvcm09InJvdGF0ZSg5MCkiLz48ZyB0cmFuc2Zvcm09InRyYW5zbGF0ZSgwLCAtNSkiPjxwYXRoIGQ9Ik0gLTEyIC0yMCBMIC0xMiAtMTUgTCAtOCAtMTUgTCAtOCAtMTAgTCAtMTUgMTAgUSAtMTYgMTQgLTE1IDE4IEwgLTE1IDIyIFEgLTE1IDI1IC0xMCAyNSBMIDEwIDI1IFEgMTUgMjUgMTUgMjIgTCAxNSAxOCBRIDE2IDE0IDE1IDEwIEwgOCAtMTAgTCA4IC0xNSBMIDEyIC0xNSBMIDEyIC0yMCBaIiBmaWxsPSJ1cmwoI3ByaW1hcnkpIiBvcGFjaXR5PSIwLjkiIGZpbHRlcj0idXJsKCNzaGFkb3cpIi8+PHBhdGggZD0iTSAtMTIgNSBMIC0xNCAxNSBRIC0xNCAxOCAgLTEyIDIwIEwgLTEwIDIyIEwgMTAgMjIgTCAxMiAyMCBRIDE0IDE4IDE0IDE1IEwgMTIgNSBaIiBmaWxsPSJ1cmwoI2FjY2VudCkiIG9wYWNpdHk9IjAuNyIvPjxlbGxpcHNlIGN4PSItNiIgY3k9IjEyIiByeD0iMyIgcnk9IjYiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjQiLz48cmVjdCB4PSI2IiB5PSI4IiB3aWR0aD0iMiIgaGVpZ2h0PSIxMCIgcng9IjEiIGZpbGw9IndoaXRlIiBvcGFjaXR5PSIwLjMiLz48L2c+PGNpcmNsZSBjeD0iLTQ1IiBjeT0iLTE1IiByPSI1IiBmaWxsPSJ1cmwoI3ByaW1hcnkpIiBmaWx0ZXI9InVybCgjZ2xvdykiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9Im9wYWNpdHkiIHZhbHVlcz0iMTswLjQ7MSIgZHVyPSIycyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L2NpcmNsZT48Y2lyY2xlIGN4PSI1MCIgY3k9IjUiIHI9IjQuNSIgZmlsbD0idXJsKCNzZWNvbmRhcnkpIiBmaWx0ZXI9InVybCgjZ2xvdykiPjxhbmltYXRlIGF0dHJpYnV0ZU5hbWU9Im9wYWNpdHkiIHZhbHVlcz0iMC40OzE7MC40IiBkdXI9IjIuNXMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9jaXJjbGU+PGNpcmNsZSBjeD0iNSIgY3k9IjUyIiByPSI1LjUiIGZpbGw9InVybCgjYWNjZW50KSIgZmlsdGVyPSJ1cmwoI2dsb3cpIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJvcGFjaXR5IiB2YWx1ZXM9IjE7MC41OzEiIGR1cj0iMS44cyIgcmVwZWF0Q291bnQ9ImluZGVmaW5pdGUiLz48L2NpcmNsZT48Y2lyY2xlIGN4PSItMzAiIGN5PSI0MCIgcj0iNCIgZmlsbD0idXJsKCNwcmltYXJ5KSIgZmlsdGVyPSJ1cmwoI2dsb3cpIj48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJvcGFjaXR5IiB2YWx1ZXM9IjAuNTsxOzAuNSIgZHVyPSIyLjJzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvY2lyY2xlPjwvZz48ZyBvcGFjaXR5PSIwLjgiIGZpbHRlcj0idXJsKCNnbG93KSI+PHBhdGggZD0iTSAzNSA0NSBRIDMyIDUwIDMyIDU1IFEgMzIgNzUgMzUgODAgUSAzNyA4NSA0MiA4NSIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI3ByaW1hcnkpIiBzdHJva2Utd2lkdGg9IjMiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPjxnIHRyYW5zZm9ybT0idHJhbnNsYXRlKDE1MCwgNTApIj48cGF0aCBkPSJNIDAgOCBMIDAgMjUgTSAxOCA4IEwgMTggMjUgTSAtMyA4IEwgMjEgOCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI3NlY29uZGFyeSkiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWNhcD0icm91bmQiLz48dGV4dCB4PSIyMCIgeT0iNiIgZm9udC1zaXplPSIxMCIgZmlsbD0idXJsKCNhY2NlbnQpIiBmb250LXdlaWdodD0iYm9sZCI+MjwvdGV4dD48L2c+PHBhdGggZD0iTSA0MCAxNDUgTCA1NSAxNDUgTCA0NSAxNTUgTCA1NSAxNjUgTCA0MCAxNjUiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhY2NlbnQpIiBzdHJva2Utd2lkdGg9IjIuOCIgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIiBzdHJva2UtbGluZWpvaW49InJvdW5kIi8+PHBhdGggZD0iTSAxNTAgMTQwIEwgMTUzIDE0OCBMIDE1OCAxMzUgTCAxNzUgMTM1IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjcHJpbWFyeSkiIHN0cm9rZS13aWR0aD0iMi41IiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiLz48L2c+PGcgb3BhY2l0eT0iMC42Ij48cG9seWdvbiBwb2ludHM9IjE2NSw5MCAxNzIsOTUgMTcyLDEwNSAxNjUsMTEwIDE1OCwxMDUgMTU4LDk1IiBmaWxsPSJub25lIiBzdHJva2U9InVybCgjc2Vjb25kYXJ5KSIgc3Ryb2tlLXdpZHRoPSIyIj48YW5pbWF0ZVRyYW5zZm9ybSBhdHRyaWJ1dGVOYW1lPSJ0cmFuc2Zvcm0iIHR5cGU9InJvdGF0ZSIgZnJvbT0iMCAxNjUgMTAwIiB0bz0iMzYwIDE2NSAxMDAiIGR1cj0iMjBzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcG9seWdvbj48cmVjdCB4PSIyOCIgeT0iMTE1IiB3aWR0aD0iMTIiIGhlaWdodD0iMTIiIGZpbGw9Im5vbmUiIHN0cm9rZT0idXJsKCNhY2NlbnQpIiBzdHJva2Utd2lkdGg9IjIiIHJ4PSIxIj48YW5pbWF0ZVRyYW5zZm9ybSBhdHRyaWJ1dGVOYW1lPSJ0cmFuc2Zvcm0iIHR5cGU9InJvdGF0ZSIgZnJvbT0iMCAzNCAxMjEiIHRvPSItMzYwIDM0IDEyMSIgZHVyPSIxNXMiIHJlcGVhdENvdW50PSJpbmRlZmluaXRlIi8+PC9yZWN0PjwvZz48cGF0aCBkPSJNIDIwIDE2NSBRIDUwIDE0NSA4MCAxNTUgTCAxNDAgMTUwIFQgMTgwIDE2MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ1cmwoI3ByaW1hcnkpIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1kYXNoYXJyYXk9IjMsMyIgb3BhY2l0eT0iMC40Ij48YW5pbWF0ZSBhdHRyaWJ1dGVOYW1lPSJzdHJva2UtZGFzaG9mZnNldCIgZnJvbT0iMCIgdG89IjEyIiBkdXI9IjNzIiByZXBlYXRDb3VudD0iaW5kZWZpbml0ZSIvPjwvcGF0aD48L3N2Zz4=')] opacity-30"></div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="inline-flex items-center gap-3 mb-6 group">
              <span className="font-bold text-2xl text-white">MathLab</span>
            </Link>
            <p className="text-slate-400 mb-6 max-w-xs">
              Empowering students worldwide with quality mathematics education from verified teachers.
            </p>
            <div className="flex gap-4">
              <a 
                href="https://github.com/NGeff" 
                target="_blank" 
                rel="noopener noreferrer" 
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-gradient-to-br hover:from-indigo-600 hover:to-purple-600 flex items-center justify-center transition-all duration-300 group"
              >
                <Github className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </a>
              <a 
                href="#" 
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-gradient-to-br hover:from-indigo-600 hover:to-purple-600 flex items-center justify-center transition-all duration-300 group"
              >
                <Twitter className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </a>
              <a 
                href="mailto:contact@edmathlab.xyz" 
                className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-gradient-to-br hover:from-indigo-600 hover:to-purple-600 flex items-center justify-center transition-all duration-300 group"
              >
                <Mail className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Learn</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/subjects" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  Subjects
                </Link>
              </li>
              <li>
                <Link to="/teachers" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  Teachers
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Company</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/about" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  About Us
                </Link>
              </li>
              <li>
                <a href="mailto:contact@edmathlab.xyz" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  Contact
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-6 text-sm uppercase tracking-wider">Legal</h4>
            <ul className="space-y-3">
              <li>
                <Link to="/terms" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  Terms of Use
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-slate-400 hover:text-indigo-400 transition-colors text-sm font-medium">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              &copy; {year} MathLab. All rights reserved.
            </p>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              Made with <Heart className="w-4 h-4 text-red-500 fill-current animate-pulse" /> for mathematics education
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}