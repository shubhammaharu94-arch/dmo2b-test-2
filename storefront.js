(() => {
  'use strict';
  const products = [
    ['Cleansing Oil',25,'Oil cleanser for your first cleanse.', 'Cleanse'],
    ['Cleansing Gel',20,'Rinse-off gel for everyday cleansing.', 'Cleanse'],
    ['Toner',18,'A light step after cleansing.', 'Prep & Treat'],
    ['Serum',32,'A lightweight step between cleansing and moisturising.', 'Prep & Treat'],
    ['Booster',30,'A targeted routine add-on.', 'Prep & Treat'],
    ['Moisturiser',28,'Daily finishing cream.', 'Moisturise'],
    ['Anti-Ageing Cream',38,'A richer cream for skin as it changes.', 'Moisturise'],
    ['Night Cream',34,'A richer evening step.', 'Moisturise'],
    ['Sunscreen',26,'Finish your morning skincare routine.', 'Sun Care'],
    ['Face Mask',24,'A leave-on moment of care.', 'Masks & Exfoliation'],
    ['Face Scrub',22,'A rinse-off exfoliating step.', 'Masks & Exfoliation'],
    ['Facial Peel',29,'An occasional exfoliating treatment.', 'Masks & Exfoliation'],
    ['Under-Eye Cream',24,'Care for the skin around your eyes.', 'Eye Care'],
    ['Eye Patches',16,'A quick under-eye ritual.', 'Eye Care']
  ];
  const articles = [
    ['A three-step morning routine','Cleanse, moisturise, and finish with sunscreen. Keep the products you use most within reach.'],
    ['How to read an ingredient list','Look for the full ingredient list, also called INCI. It helps you check for ingredients you prefer or avoid.'],
    ['Making time for skincare on busy days','Choose the steps you can make time for. A short routine still gives you a moment to care for yourself.']
  ];
  const policies = [
    ['Delivery','Options, costs, regions and timelines are to be confirmed.'],
    ['Returns','Eligibility, the request window and the returns process are to be confirmed.'],
    ['Privacy','Data use, storage and contact details are to be confirmed.'],
    ['Terms','Seller details, payments and order terms are to be confirmed.']
  ];
  const dialog = document.querySelector('#store-panel');
  const title = dialog.querySelector('h2');
  const body = dialog.querySelector('#panel-body');
  const status = dialog.querySelector('#panel-status');
  const bag = new Map();
  const count = document.getElementById('bag-count');
  function refreshCount() {
    const quantity = [...bag.values()].reduce((total, value) => total + value, 0);
    count.textContent = quantity ? '(' + quantity + ')' : '';
  }
  let opener;
  function add(parent, tag, text) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  }
  function button(parent, label, action) {
    const el = add(parent, 'button', label);
    el.type = 'button';
    el.addEventListener('click', action);
    return el;
  }
  function open(label, render) {
    if (!dialog.open) opener = document.activeElement;
    title.textContent = label;
    body.replaceChildren();
    status.textContent = '';
    render(body);
    if (!dialog.open) dialog.showModal();
    (body.querySelector('input') || title).focus();
  }
  dialog.addEventListener('close', () => { if (opener) opener.focus(); });
  function product(index) {
    const [name, price, description] = products[index];
    open(name, (panel) => {
      add(panel, 'p', '£' + price + ' · Sample price');
      add(panel, 'p', description);
      if (index === 3) add(panel, 'p', 'How to use: Apply before moisturiser. Final usage directions are pending.');
      add(panel, 'p', index === 3 ? 'Formula concept: glycerin and hyaluronic acid. Full INCI pending approval.' : 'Full ingredient list and usage directions are pending approval.');
      button(panel, 'Add to bag', () => {
        bag.set(index, (bag.get(index) || 0) + 1);
        refreshCount();
        status.textContent = name + ' added. Quantity in bag: ' + bag.get(index) + '.';
      });
      button(panel, 'View bag', showBag);
    });
  }
  function showBag() {
    open('Your bag', (panel) => {
      if (!bag.size) add(panel, 'p', 'Your bag is empty.');
      else {
        const list = add(panel, 'ul');
        let total = 0;
        for (const [index, quantity] of bag) {
          const [name, price] = products[index];
          total += price * quantity;
          const row = add(list, 'li', name + ' × ' + quantity);
          const remove = button(row, 'Remove one', () => {
            if (quantity > 1) bag.set(index, quantity - 1);
            else bag.delete(index);
            refreshCount();
            showBag();
          });
          remove.setAttribute('aria-label', 'Remove one ' + name);
        }
        add(panel, 'p', 'Sample total £' + total);
      }
      add(panel, 'p', 'This preview does not accept orders or payments.');
    });
  }
  function listProducts(category, search) {
    open(search ? 'Search Glow Skin' : category, (panel) => {
      const input = search ? add(panel, 'input') : null;
      if (input) {
        input.type = 'search';
        input.placeholder = 'Search products or ingredients';
        input.setAttribute('aria-label', input.placeholder);
      }
      const list = add(panel, 'ul');
      const update = () => {
        const term = input ? input.value.trim().toLowerCase() : '';
        list.replaceChildren();
        products.forEach(([name, price, description, group], index) => {
          const terms = [name, description, group, index === 3 ? 'glycerin hyaluronic acid' : ''].join(' ').toLowerCase();
          if ((search || group === category) && terms.includes(term)) {
            button(add(list, 'li'), name + ' · £' + price, () => product(index));
          }
        });
        if (!list.children.length) add(list, 'li', 'No matching products.');
      };
      if (input) input.addEventListener('input', update);
      update();
    });
  }

  const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-product],[data-action],[data-category],[data-article],[data-policy],[data-social]');
    if (!trigger) return;
    const { product: productName, action, category, article, policy, social } = trigger.dataset;
    if (productName) {
      const index = products.findIndex(([name]) => slug(name) === productName);
      if (index >= 0) product(index);
    } else if (category) listProducts(category, false);
    else if (action === 'search') listProducts('', true);
    else if (action === 'bag') showBag();
    else if (action === 'add-serum') {
      bag.set(3, (bag.get(3) || 0) + 1);
      refreshCount();
      showBag();
    } else if (article != null && articles[Number(article)]) {
      const [name, copy] = articles[Number(article)];
      open(name, (panel) => add(panel, 'p', copy));
    } else if (policy != null && policies[Number(policy)]) {
      const [name, copy] = policies[Number(policy)];
      open(name, (panel) => add(panel, 'p', copy));
    } else if (social) open(social, (panel) => add(panel, 'p', 'Profile link coming soon.'));
  });
})();
