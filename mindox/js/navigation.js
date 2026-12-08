/* MINDOX - navigation.js : routeur par hash */

const Nav = {
  routes: {},
  current: null,

  register(name, render) { this.routes[name] = render; },

  go(path) { location.hash = '#/' + path; },

  parse() {
    const h = location.hash.replace(/^#\//, '') || 'home';
    const [name, ...rest] = h.split('/');
    return { name, arg: rest.join('/') };
  },

  onChange() {
    const { name, arg } = this.parse();
    this.current = name;
    const render = this.routes[name] || this.routes.home;
    const view = document.getElementById('view');
    view.scrollTop = 0;
    window.scrollTo(0, 0);
    render(view, arg);
    document.querySelectorAll('.bnav button').forEach(b => {
      b.classList.toggle('active', b.dataset.route === name);
    });
  },

  start() {
    window.addEventListener('hashchange', () => this.onChange());
    this.onChange();
  }
};
