/* MINDOX - قاموس محلي بسيط (عربي ⇄ إنجليزي، كلمات شائعة) */
ToolRegistry.register('text-dictionary', {
  render(c) {
    const D = {
      'بيت': 'house', 'كتاب': 'book', 'ماء': 'water', 'خبز': 'bread', 'شمس': 'sun', 'قمر': 'moon', 'نجم': 'star',
      'رجل': 'man', 'امرأة': 'woman', 'طفل': 'child', 'مدرسة': 'school', 'قلم': 'pen', 'باب': 'door', 'نافذة': 'window',
      'سيارة': 'car', 'طريق': 'road', 'شجرة': 'tree', 'زهرة': 'flower', 'طير': 'bird', 'قط': 'cat', 'كلب': 'dog',
      'حب': 'love', 'سلام': 'peace', 'وقت': 'time', 'يوم': 'day', 'ليلة': 'night', 'صباح': 'morning', 'مساء': 'evening',
      'صديق': 'friend', 'عائلة': 'family', 'عمل': 'work', 'مال': 'money', 'طعام': 'food', 'شراب': 'drink',
      'كبير': 'big', 'صغير': 'small', 'جديد': 'new', 'قديم': 'old', 'جميل': 'beautiful', 'سريع': 'fast', 'بطيء': 'slow',
      'حار': 'hot', 'بارد': 'cold', 'سهل': 'easy', 'صعب': 'difficult', 'قريب': 'near', 'بعيد': 'far',
      'أكل': 'eat', 'شرب': 'drink', 'ذهب': 'go', 'جاء': 'come', 'قرأ': 'read', 'كتب': 'write', 'تكلم': 'speak', 'سمع': 'hear',
      'نعم': 'yes', 'لا': 'no', 'شكرا': 'thank you', 'مرحبا': 'hello', 'وداعا': 'goodbye', 'اليوم': 'today', 'غدا': 'tomorrow', 'أمس': 'yesterday',
      'هاتف': 'phone', 'حاسوب': 'computer', 'إنترنت': 'internet', 'ملف': 'file', 'صورة': 'picture', 'فيديو': 'video', 'صوت': 'sound',
      'أحمر': 'red', 'أزرق': 'blue', 'أخضر': 'green', 'أصفر': 'yellow', 'أسود': 'black', 'أبيض': 'white',
      'واحد': 'one', 'اثنان': 'two', 'ثلاثة': 'three', 'أربعة': 'four', 'خمسة': 'five', 'ستة': 'six', 'سبعة': 'seven', 'ثمانية': 'eight', 'تسعة': 'nine', 'عشرة': 'ten'
    };
    const REV = {};
    for (const k in D) REV[D[k]] = k;
    const ar = I18n.lang === 'ar';
    c.innerHTML = `
      <div class="kbadge">${ar ? 'قاموس محلي: ' + Object.keys(D).length + ' كلمة شائعة (عربي ⇄ إنجليزي)' : 'Local dictionary: ' + Object.keys(D).length + ' common words (AR ⇄ EN)'}</div>
      ${Kit.txt('dt-q', ar ? 'ابحث بالعربية أو الإنجليزية' : 'Search AR or EN', '')}
      ${Kit.out('dt-out')}`;
    const calc = () => {
      const q = Kit.val('dt-q').trim().toLowerCase();
      if (!q) { document.getElementById('dt-out').hidden = true; return; }
      const hits = [];
      for (const k in D) if (k.includes(q) || D[k].includes(q)) hits.push([k, D[k]]);
      if (!hits.length) return Kit.err('dt-out', ar ? 'غير موجودة في القاموس المحلي' : 'Not in the local dictionary');
      Kit.showOut('dt-out', hits.slice(0, 20).map(([a, e]) =>
        `<div class="kstat"><span dir="rtl">${a}</span><b dir="ltr">${e}</b></div>`).join(''));
    };
    document.getElementById('dt-q').addEventListener('input', calc);
  }
});
