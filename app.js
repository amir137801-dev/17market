(() => {
  const $ = id => document.getElementById(id);
  const fa = n => new Intl.NumberFormat('fa-IR').format(Number(n)||0);
  let db, products = [], cart = [], category = 'همه';
  const showError = msg => { $('status').textContent = msg; $('status').classList.add('error'); };
  if (!window.supabase || !window.SUPABASE_URL || !window.SUPABASE_ANON_KEY) {
    showError('کتابخانه یا تنظیمات اتصال پایگاه داده بارگذاری نشده است.'); return;
  }
  db = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);

  async function loadProducts() {
    $('status').textContent = 'در حال دریافت محصولات...';
    // نام ستون‌ها مطابق ساختار واقعی جدول شماست: active و category
    const { data, error } = await db.from('products')
      .select('id,name,description,price,category,image_url,active')
      .eq('active', true)
      .order('name');
    if (error) {
      console.error('Supabase products error:', error);
      showError('خطا در دریافت محصولات: ' + error.message);
      return;
    }
    products = data || [];
    renderCategories();
    renderProducts();
    $('status').textContent = products.length ? `${fa(products.length)} محصول موجود است.` : 'هنوز محصول فعالی ثبت نشده است.';
  }
  function renderCategories() {
    const cats = ['همه', ...new Set(products.map(p => p.category).filter(Boolean))];
    $('categories').innerHTML = '';
    cats.forEach(c => {
      const b = document.createElement('button');
      b.textContent = c; b.className = c === category ? 'active' : '';
      b.onclick = () => { category = c; renderCategories(); renderProducts(); };
      $('categories').appendChild(b);
    });
  }
  function renderProducts() {
    const term = $('search').value.trim().toLowerCase();
    const list = products.filter(p => (category === 'همه' || p.category === category) &&
      (`${p.name||''} ${p.description||''}`.toLowerCase().includes(term)));
    $('products').innerHTML = '';
    list.forEach(p => {
      const card = document.createElement('article'); card.className = 'card';
      const img = document.createElement('img'); img.src = p.image_url || ''; img.alt = p.name || 'محصول';
      img.onerror = () => { img.style.display = 'none'; };
      const title = document.createElement('h3'); title.textContent = p.name || 'محصول';
      const price = document.createElement('p'); price.className = 'price'; price.textContent = `${fa(p.price)} تومان`;
      const btn = document.createElement('button'); btn.textContent = 'افزودن به سبد خرید'; btn.onclick = () => addToCart(p);
      card.append(img,title,price,btn); $('products').appendChild(card);
    });
    if (!list.length && products.length) $('products').innerHTML = '<p>محصولی در این دسته یا با این جست‌وجو پیدا نشد.</p>';
  }
  $('search').addEventListener('input', renderProducts);
  function addToCart(p) {
    const item = cart.find(x => x.id === p.id);
    if (item) item.quantity++; else cart.push({id:p.id,name:p.name,price:Number(p.price)||0,quantity:1});
    renderCart(); $('cartPanel').classList.add('open');
  }
  function renderCart() {
    $('cartCount').textContent = fa(cart.reduce((s,x)=>s+x.quantity,0));
    $('cartItems').innerHTML = '';
    cart.forEach(item => {
      const row = document.createElement('div'); row.className='cart-row';
      const label = document.createElement('span'); label.textContent = `${item.name} × ${fa(item.quantity)}`;
      const amount = document.createElement('strong'); amount.textContent = `${fa(item.price*item.quantity)} تومان`;
      const remove = document.createElement('button'); remove.textContent='حذف'; remove.onclick=()=>{cart=cart.filter(x=>x.id!==item.id);renderCart();};
      row.append(label,amount,remove); $('cartItems').appendChild(row);
    });
    $('cartTotal').textContent = `${fa(cart.reduce((s,x)=>s+x.price*x.quantity,0))} تومان`;
  }
  $('cartToggle').onclick=()=>$('cartPanel').classList.add('open');
  $('closeCart').onclick=()=>$('cartPanel').classList.remove('open');

  $('orderForm').addEventListener('submit', async e => {
    e.preventDefault();
    if (!cart.length) { alert('سبد خرید خالی است.'); return; }
    const form = new FormData(e.currentTarget);
    const total = cart.reduce((s,x)=>s+x.price*x.quantity,0);
    const order = {
      customer_name: String(form.get('customer_name')).trim(),
      phone: String(form.get('phone')).trim(),
      address: String(form.get('address')).trim(),
      note: String(form.get('note')||'').trim(),
      total, status:'new', payment_method:'cash_on_delivery'
    };
    const submit = e.currentTarget.querySelector('button[type="submit"]');
    submit.disabled=true; submit.textContent='در حال ثبت سفارش...';
    try {
      const {data, error} = await db.from('orders').insert(order).select('id').single();
      if (error) throw error;
      const rows = cart.map(x=>({order_id:data.id,product_id:x.id,product_name:x.name,quantity:x.quantity,unit_price:x.price}));
      const result = await db.from('order_items').insert(rows);
      if (result.error) throw result.error;
      alert('سفارش شما ثبت شد. پرداخت هنگام تحویل انجام می‌شود.');
      cart=[]; renderCart(); e.currentTarget.reset(); $('cartPanel').classList.remove('open');
    } catch(err) {
      console.error('Order submit error:',err);
      alert('ثبت سفارش انجام نشد: '+err.message+'\\nلطفاً با فروشگاه تماس بگیرید.');
    } finally { submit.disabled=false; submit.textContent='ثبت سفارش و پرداخت در محل'; }
  });
  loadProducts();
})();