(() => {
  'use strict';
  const lang = () => document.documentElement.lang === 'tr' ? 'tr' : 'en';
  const normalize = text => text.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const depts = [...document.querySelectorAll('details.dept')];
  const search = document.querySelector('#team-search');
  const filters = document.querySelector('.team-filters');
  let category = 'all';
  // Original English department descriptions stay intact; Turkish counterparts are additive.
  const descriptions = {
    admin: 'Konferans sırasında bir şeye mi ihtiyacın var? Daha sormadan yanında olacaklar! Sen unutulmaz bir konferans deneyimi yaşayıp güzel anılar biriktirirken, onlar her şeyin sorunsuz ve uyum içinde ilerlemesi için perde arkasında çalışır. Çalışkan ekipleri ve onlara yol gösteren liderleriyle deneyimini her gün daha iyi hale getirmek için çabalarlar. Onlar konferansımızın gizli kahramanları ve organizasyonumuzun bel kemiğidir.',
    finance: 'Finansın sayılardan çok daha fazlası olduğunu kanıtlayan ekiple tanış: liderlik, strateji ve başarı! Ayrıntılara gösterdikleri özen, bağlılıkları ve güçlü sorumluluk duygularıyla her planın sağlam temeller üzerine kurulması için yorulmadan çalışırlar. Her hedefi ulaşılabilir ve sürdürülebilir kılma çabaları ve destekleri, konferansımızın hayata geçmesinde önemli bir rol oynar.',
    it: 'Kusursuz işleyen her deneyimin arkasında, onu mümkün kılmak için çalışan parlak zihinler vardır! IT ekibi liderlerimiz teknik uzmanlıkları, yaratıcılıkları ve yenilik tutkularıyla her ayrıntının doğru çalışmasını sağlar. Beklenmedik sorunları çözmekten sistemleri işler halde tutmaya kadar her zaman bir adım öndeler; unutulmaz bir deneyimin önünde hiçbir şey durmasın diye çalışıyorlar.',
    'public-relations': 'Bir sorun mu var, yardıma mı ihtiyacın var? Her zaman bir adım uzağındalar! İyi organize edilen her anın arkasındaki bu ekip, takım ruhu ve deneyimiyle konferansımızı ileri taşır. Enerjileri, sıcaklıkları ve özverileriyle sorunlarını çözmeye ve her şeyin yolunda gitmesini sağlamaya hazırlar. Kusursuz bir konferans için yorulmadan çalışırken, ihtiyaç duyduğunda yanında olacaklar!',
    media: 'Konferansımızın yaratıcı yüzüyle tanış! Yetenekleri, özgün bakış açıları ve ilham veren vizyonlarıyla en unutulmaz anlarımızı yakalamak için çalışırlar. Her ayrıntı onlar için önemlidir; özverileri sayesinde konferansın ruhu her kareye yansır. Yaratıcılıkları ve tutkuları sayesinde tekrar tekrar paylaşmaya değer anılar biriktirmeye hazırız!',
    press: 'Her unutulmaz anın arkasında onu hayata geçiren bir ekip vardır. Basın ekibimizin eş başkanları, bağlılıkları ve tutkularıyla her anı yakalamaya hazır. Yaratıcılıkları ve emekleriyle konferansımızın öne çıkan anlarını görünür kılacaklar. Konferansı onların gözünden görmeye hazır ol! En değerli anlarını kaydedip sana ulaştırmak için yorulmadan çalışıyorlar.',
    security: 'Konferans boyunca düzenin korunmasından ve güvenli bir ortamın sağlanmasından sorumlu olan Güvenlik eş başkanlarımız, her şeyin sorunsuz işlemesinde önemli rol oynar. Özverileri ve ayrıntılara gösterdikleri özenle tüm katılımcılar için güvenli, düzenli bir deneyim sunmaya hazırlar. Güvenliği öncelik alarak konferansın en iyi şekilde sürmesini sağlarlar. Hızlı müdahaleyi güç ve bağlılıkla birleştiren bu ekiple konferansımız daha da özel hale geliyor.',
    entertainment: 'Her harika konferansın enerjiye ve biraz eğlenceye ihtiyacı vardır; Eğlence ekibimiz yaratıcılığıyla bunları getirmeye hazır! Ekip liderlerimiz her anı heyecan verici bir deneyime dönüştürmek ve konferansın ruhunu canlı tutmak için çalışır. Sıkılmaya fırsatın olmayacak. Eğlenceye hazır ol, çünkü ekibimiz daha yeni başlıyor! Sen başarılarına yenilerini eklerken deneyimini eğlenceli ve unutulmaz kılmak için ellerinden geleni yapacaklar.'
  };
  const roleNames = {Admin:'Admin',Finance:'Finans',IT:'IT','Public Relations':'Halkla İlişkiler',Media:'Medya',Press:'Basın',Security:'Güvenlik',Entertainment:'Eğlence'};
  for (const dept of depts) {
    const text = dept.querySelector('.dept-text');
    if (text && descriptions[dept.id]) {text.dataset.en=text.textContent; text.dataset.tr=descriptions[dept.id];}
    dept.querySelectorAll('.member-role').forEach(el => {
      const en=el.textContent.trim(); el.dataset.en=en;
      const match=en.match(/^(Deputy Head|Co-Head|Head) of (.+)$/);
      if(match) el.dataset.tr=(roleNames[match[2]] || match[2])+' '+({'Deputy Head':'Başkan Yardımcısı','Co-Head':'Eş Başkanı',Head:'Başkanı'}[match[1]]);
    });
  }
  function translateAdded(){
    document.querySelectorAll('.dept-text[data-en], .member-role[data-en]').forEach(el => el.textContent=el.dataset[lang()]);
    document.querySelector('.team-filters')?.setAttribute('aria-label',lang()==='tr'?'Ekip filtreleri':'Team filters');
  }
  if(search && filters){
    const chips = [{id:'all',tr:'Tüm ekip',en:'Everyone'}, ...depts.map(d=>({id:d.id,tr:d.querySelector('.dept-title').dataset.tr,en:d.querySelector('.dept-title').dataset.en}))];
    for(const item of chips){
      const button=document.createElement('button');button.type='button';button.className='filter-chip';button.dataset.category=item.id;button.dataset.en=item.en;button.dataset.tr=item.tr;button.textContent=item[lang()];button.setAttribute('aria-pressed',String(item.id===category));
      button.addEventListener('click',()=>{category=item.id;applyFilter()});filters.append(button);
    }
    const reset=document.querySelector('.reset-search');
    const initialOpen=new Map(depts.map(d=>[d,d.open]));
    function applyFilter(){
      const term=normalize(search.value.trim());let total=0;
      const active=Boolean(term || category!=='all');
      for(const dept of depts){
        const title=dept.querySelector('.dept-title');const deptText=normalize(title.dataset.tr+' '+title.dataset.en);let visible=0;
        for(const member of dept.querySelectorAll('.member')){
          const role=member.querySelector('.member-role');const text=normalize(member.textContent+' '+role.dataset.en+' '+role.dataset.tr+' '+deptText);
          const show=(category==='all'||category===dept.id)&&(!term||text.includes(term));member.hidden=!show;if(show)visible++;
        }
        dept.hidden=visible===0;
        if(active && visible)dept.open=true;
        if(!active)dept.open=initialOpen.get(dept);
        total+=visible;
      }
      filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
      document.querySelector('.team-results').textContent=lang()==='tr'?(total?`${total} ekip üyesi`:'Sonuç bulunamadı. Başka bir isim veya ekip dene.'):(total?`${total} team member${total===1?'':'s'}`:'No matches. Try another name or team.');
      reset.hidden=!active;
      document.querySelector('.team-actions').hidden=total===0;
    }
    search.addEventListener('input',applyFilter);
    reset.addEventListener('click',()=>{search.value='';category='all';applyFilter();search.focus()});
    window.addEventListener('ykmun:lang',applyFilter);applyFilter();
  }
  const symbols={delegate:'◎',admin:'✧',press:'▣',group:'◇'};
  document.querySelectorAll('.choose-card').forEach(card=>{const symbol=document.createElement('span');symbol.className='role-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=symbols[card.dataset.role];card.prepend(symbol)});
  const steps=document.querySelector('.application-steps');
  if(steps){
    const update=()=>{const current=!document.getElementById('done').hidden?'done':!document.getElementById('review').hidden?'review':document.getElementById('panel').hidden?'choose':'form';steps.querySelectorAll('li').forEach(li=>{li.classList.toggle('is-current',li.dataset.step===current);if(li.dataset.step===current)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current')})};
    const observer=new MutationObserver(update);['choose','panel','review','done'].forEach(id=>observer.observe(document.getElementById(id),{attributes:true,attributeFilter:['hidden']}));update();
  }
  translateAdded();window.addEventListener('ykmun:lang',translateAdded);
})();
