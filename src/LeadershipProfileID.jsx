import { useState, useMemo, useEffect, useRef } from "react";

// ── PALETTE ──────────────────────────────────────────────────────
const P = {
  white:   "#FFFFFF",
  bg:      "#FAFBFA",
  panel:   "#F0F5F2",
  border:  "#E0E6E1",
  text:    "#1A1A1A",
  mid:     "#4A5550",
  dim:     "#7A8A82",
  green:   "#2D6A4F",
  greenSoft:"#3A8A65",
  greenBg: "#EBF5EF",
  strong:  "#2D6A4F",
  developing: "#B07D2A",
  weak:    "#C0392B",
  devBg:   "#FDF6EC",
  weakBg:  "#FDF0EF",
  strongBg:"#EBF5EF",
};

// ── DATA ─────────────────────────────────────────────────────────
const KHD = {
  front:  { label: "Depan",   jv: "Ing ngarso sung tulodho",   gloss: "Menentukan arah & menjadi teladan" },
  middle: { label: "Tengah",  jv: "Ing madyo mangun karso",    gloss: "Membangun kepercayaan & keamanan tim" },
  behind: { label: "Belakang",jv: "Tut wuri handayani",        gloss: "Mengembangkan orang & mengelola kinerja" },
};

const KHD_ITEMS = [
  { pos:"front",  t:"Saya memberi tim saya gambaran yang jelas tentang ke mana kita menuju." },
  { pos:"front",  t:"Saya mencontohkan sendiri sebelum meminta orang lain melakukan sesuatu." },
  { pos:"front",  t:"Ketika prioritas tidak jelas, saya yang menetapkan arahnya." },
  { pos:"front",  t:"Orang-orang tahu apa yang saya perjuangkan dan standar apa yang saya pegang." },
  { pos:"middle", t:"Anggota tim saya berani tidak setuju dengan saya secara terbuka, tanpa ragu." },
  { pos:"middle", t:"Tim saya menyampaikan kabar buruk kepada saya lebih awal, bukan setelah terlambat." },
  { pos:"middle", t:"Saya memastikan orang yang pendiam pun didengar, bukan hanya yang vokal." },
  { pos:"middle", t:"Ketika semangat tim turun, saya aktif membangun kembali kepercayaan dan energi." },
  { pos:"behind", t:"Ketika seseorang kesulitan, saya biarkan mereka mencari solusinya sendiri, bukan langsung mengambil alih." },
  { pos:"behind", t:"Orang-orang yang pernah saya pimpin telah berkembang ke peran yang lebih besar." },
  { pos:"behind", t:"Saya melatih individu pada kelemahan spesifik mereka, bukan sekadar memberi tugas." },
  { pos:"behind", t:"Saya mendelegasikan tanggung jawab yang nyata, bukan hanya pekerjaan kecil." },
];

const FREQ = ["Tidak Pernah","Jarang","Kadang","Sering","Selalu"];

const DISC_ITEMS = [
  { q:"Saat ada tekanan, saya paling:", o:{ D:"Tegas", I:"Optimis", S:"Tenang", C:"Hati-hati" }},
  { q:"Orang mungkin bilang saya terlalu:", o:{ D:"Blak-blakan", I:"Banyak bicara", S:"Mengalah", C:"Perfeksionis" }},
  { q:"Saya mengambil keputusan berdasarkan:", o:{ D:"Hasil", I:"Orang & intuisi", S:"Keharmonisan", C:"Data & fakta" }},
  { q:"Ritme alami saya adalah:", o:{ D:"Cepat", I:"Bersemangat", S:"Stabil", C:"Cermat" }},
  { q:"Rapat yang ideal bagi saya adalah:", o:{ D:"Singkat & langsung", I:"Terbuka & hidup", S:"Tenang & inklusif", C:"Terstruktur & tuntas" }},
  { q:"Saat tidak setuju, saya:", o:{ D:"Langsung bilang", I:"Diskusi hangat", S:"Menahan diri demi suasana", C:"Susun argumen logis" }},
  { q:"Saya terbaik ketika:", o:{ D:"Memimpin keputusan", I:"Menghubungkan orang", S:"Mendukung tim", C:"Memastikan kualitas" }},
  { q:"Kekuatan terbesar saya adalah:", o:{ D:"Dorongan", I:"Antusiasme", S:"Kesetiaan", C:"Ketelitian" }},
];

const DISC_NAME = { D:"Penggerak", I:"Penyemangat", S:"Penyeimbang", C:"Penganalisis" };
const DISC_TAG  = {
  D:"langsung & berorientasi hasil",
  I:"hangat & berorientasi orang",
  S:"stabil & berorientasi keharmonisan",
  C:"teliti & berorientasi logika",
};
const DISC_EDGE = {
  D:"Anda bergerak cepat dan tidak ragu memutuskan — orang selalu tahu di mana posisi Anda.",
  I:"Anda membawa energi dan kehangatan — orang ingin mengikuti Anda dan merasa diperhatikan.",
  S:"Anda adalah kehadiran yang stabil — konsisten, sabar, dan bisa diandalkan.",
  C:"Anda membawa standar dan kejernihan logika — pekerjaan Anda solid dan bisa dipercaya.",
};

// 12 strategy blocks — DISC × gap position
const STRATEGY = {
  D:{
    front:`Arah biasanya kekuatan Anda — kalau skornya rendah, kemungkinan Anda terburu-buru melewati "mengapa". Anda memberi tahu apa dan kapan, tapi bukan maknanya. Luangkan satu kalimat: mengapa ini penting. Orang mengeksekusi rencana yang mereka pahami; mereka sekadar patuh pada rencana yang tidak mereka mengerti.`,
    middle:`Blak-blakan Anda bukan masalahnya — tidak terduga itulah masalahnya. Bangun rasa aman melalui struktur, bukan kelembutan: tanya orang paling pendiam terlebih dahulu, beri seseorang tugas eksplisit untuk mencari kelemahan rencana Anda, dan puji secara terbuka siapa pun yang membawa kabar buruk. Pujian dari pemimpin yang sulit terkesan bobotnya dua kali lipat.`,
    behind:`Anda lebih suka melakukan sendiri daripada menunggu orang belajar — akhirnya Anda ambil alih dan delegasi tidak jalan. Bangun sistem delegasi: serahkan hasil akhir dengan batasan yang jelas, lalu biarkan orang gagal dengan aman dalam batas itu. Tugas Anda adalah mencetak operator, bukan menjadi operator terbaik.`,
  },
  I:{
    front:`Anda menginspirasi, tapi visinya tetap menjadi perasaan, bukan rencana. Pasang ritual perencanaan yang mengubah energi Anda menjadi peta jalan nyata — tujuan tertulis, penanggung jawab, tenggat waktu. Antusiasme Anda mengantarkan orang ke garis start; struktur mengantarkan mereka ke garis finish.`,
    middle:`Mengejutkan untuk Anda, karena orang menyukai Anda — sehingga Anda mengira kepercayaan sudah terbentuk. Jebakan Anda bukan kedinginan, melainkan keharmonisan: Anda menjaga suasana tetap menyenangkan dan menghindari konflik keras, sehingga masalah nyata tetap tersembunyi. Menyenangkan bukan berarti aman. Jadikan ketidaksetujuan sebagai tugas, bukan suasana hati — tanya orang pendiam lebih dulu, dan beri penghargaan terbuka bagi yang membawa berita buruk.`,
    behind:`Anda percaya pada orang, tapi menghindari percakapan akuntabilitas yang berat, dan tindak lanjut Anda tidak konsisten. Jadikan umpan balik sebagai ritual tetap, bukan urusan suasana hati — jadwalkan sesi check-in yang tetap berjalan meskipun suasana sedang tidak ideal. Kepercayaan tanpa tindak lanjut tidak mengembangkan siapapun.`,
  },
  S:{
    front:`Anda merencanakan dengan steady tapi menghindari langkah berani, sehingga arahnya terasa aman namun kecil. Sebelum memutuskan, paksa satu pertanyaan: seperti apa versi 10x-nya? Anda tidak harus mengambilnya — tapi tim Anda perlu merasakan Anda melangkah lebih jauh, bukan sekadar mempertahankan.`,
    middle:`Anda hangat dan sabar, yang tampak seperti keamanan — tapi Anda menghindari konflik sampai masalah nyata terkubur di bawah keharmonisan palsu. Perlakukan memunculkan konflik sebagai bagian dari pekerjaan, bukan ancaman terhadapnya. Jadwalkan percakapan sulit itu; tim yang tidak pernah tidak setuju bukan aman, melainkan diam.`,
    behind:`Anda mendukung orang, tapi terlalu lunak terhadap kinerja di bawah standar — Anda menyerap masalah daripada mengatasinya. Sepakati standar dan tenggat waktu di awal sehingga akuntabilitas bukan urusan personal, melainkan kesepakatan bersama. Kebaikan tanpa standar secara diam-diam menahan orang dari berkembang.`,
  },
  C:{
    front:`Anda membangun rencana yang cermat tapi tenggelam dalam detail, sehingga gambaran besar tidak pernah sampai ke tim. Rilis arah di 80% dan tetapkan batas waktu keputusan. Visi yang cukup jelas hari ini lebih baik daripada visi sempurna yang terlambat datang.`,
    middle:`Keadilan Anda menciptakan sejenis rasa aman — tapi mata kritis Anda bisa membuat orang takut salah. Pisahkan dengan tegas antara kritik terhadap ide dan kritik terhadap orang. "Rencana ini ada celahnya" membangun keamanan; "kamu ceroboh" menghancurkannya. Blak-blakan yang sama, efek yang berlawanan. Dan hargai secara terbuka orang yang berani melapor.`,
    behind:`Standar Anda adalah aset, tapi membuatnya Anda cenderung mikromanajer dan menurunkan moral. Delegasikan hasil, bukan metode — definisikan seperti apa "cukup baik" secara eksplisit, lalu biarkan orang mencapainya dengan cara mereka sendiri. Jalur mereka tidak akan sama dengan jalur Anda; itu tidak apa-apa selama hasilnya melewati standar.`,
  },
};

const BAND = { strong:"Kuat", developing:"Berkembang", weak:"Perlu Perhatian" };
function bandOf(s){ return s>=12?"strong":s>=8?"developing":"weak"; }

// ── MAIN ──────────────────────────────────────────────────────────
export default function LeadershipProfileID() {
  const [stage, setStage]   = useState("intro");
  const [khd,   setKhd]     = useState(Array(12).fill(null));
  const [disc,  setDisc]    = useState(Array(8).fill(null));

  const khdDone  = khd.every(v=>v!==null);
  const discDone = disc.every(v=>v!==null);

  const result = useMemo(()=>{
    if(!khdDone||!discDone) return null;
    const scores={front:0,middle:0,behind:0};
    KHD_ITEMS.forEach((it,i)=>scores[it.pos]+=khd[i]);
    const bands={
      front:  bandOf(scores.front),
      middle: bandOf(scores.middle),
      behind: bandOf(scores.behind),
    };
    const tally={D:0,I:0,S:0,C:0};
    disc.forEach(v=>tally[v]++);
    let dom="D";
    Object.keys(tally).forEach(k=>{ if(tally[k]>tally[dom]) dom=k; });
    const maxv=Math.max(...Object.values(tally));
    const tied=Object.keys(tally).filter(k=>tally[k]===maxv);
    if(tied.length>1 && disc[7] && tied.includes(disc[7])) dom=disc[7];
    return {scores,bands,dom};
  },[khd,disc,khdDone,discDone]);

  const bandColor = b=>({strong:P.strong,developing:P.developing,weak:P.weak}[b]);
  const bandBg    = b=>({strong:P.strongBg,developing:P.devBg,weak:P.weakBg}[b]);

  const globals = `
    @import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600&display=swap');
    *{box-sizing:border-box;margin:0;padding:0;}
    .ff{font-family:'Fraunces',Georgia,serif;}
    .btn{cursor:pointer;transition:all .14s ease;border:none;font-family:'Inter',sans-serif;}
    .btn:hover{filter:brightness(.94);}
    .btn:disabled{opacity:.35;cursor:not-allowed;}
    .opt{cursor:pointer;transition:border-color .12s,background .12s;font-family:'Inter',sans-serif;}
    .opt:hover{border-color:${P.green} !important;}
    @keyframes barIn{from{width:0}to{width:var(--w)}}
    @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
    @media(prefers-reduced-motion:reduce){.bar-anim{animation:none !important}.fade-up{animation:none !important}}
  `;

  return (
    <div style={{minHeight:"100vh",background:P.bg,fontFamily:"'Inter',system-ui,sans-serif",color:P.text}}>
      <style>{globals}</style>

      {/* top bar */}
      <div style={{background:P.white,borderBottom:`1px solid ${P.border}`,padding:"16px 0"}}>
        <div style={{maxWidth:720,margin:"0 auto",padding:"0 24px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div>
            <div style={{fontSize:11,letterSpacing:3,color:P.green,fontWeight:600}}>LEADERLENS</div>
            <div className="ff" style={{fontSize:17,color:P.text,marginTop:2}}>Profil Posisi & Gaya Kepemimpinan</div>
          </div>
          {stage!=="intro" && stage!=="result" && (
            <div style={{fontSize:13,color:P.dim}}>
              {stage==="khd"?"Bagian 1 dari 2":"Bagian 2 dari 2"}
            </div>
          )}
        </div>
      </div>

      <div style={{maxWidth:720,margin:"0 auto",padding:"0 24px 80px"}}>
        {stage==="intro"  && <Intro  C={P} onStart={()=>setStage("khd")}/>}
        {stage==="khd"    && <SectionKHD  C={P} khd={khd}  setKhd={setKhd}  khdDone={khdDone}
                                onBack={()=>setStage("intro")} onNext={()=>setStage("disc")}/>}
        {stage==="disc"   && <SectionDISC C={P} disc={disc} setDisc={setDisc} discDone={discDone}
                                onBack={()=>setStage("khd")}  onNext={()=>setStage("result")}/>}
        {stage==="result" && result && <Result C={P} result={result} bandColor={bandColor} bandBg={bandBg}
                                onRestart={()=>{setKhd(Array(12).fill(null));setDisc(Array(8).fill(null));setStage("intro");}}/>}
      </div>
    </div>
  );
}

// ── INTRO ─────────────────────────────────────────────────────────
function Intro({C,onStart}){
  return(
    <div style={{padding:"48px 0 32px"}}>
      <div style={{fontSize:11,letterSpacing:3,color:C.green,fontWeight:600,marginBottom:12}}>DIAGNOSTIK KEPEMIMPINAN</div>
      <h1 className="ff" style={{fontSize:32,lineHeight:1.2,fontWeight:700,maxWidth:560}}>
        Temukan di mana Anda kuat — dan di mana Anda tanpa sadar lengah.
      </h1>
      <p style={{color:C.mid,fontSize:15.5,lineHeight:1.7,marginTop:20,maxWidth:580}}>
        Setiap pemimpin punya tiga kewajiban: menetapkan arah dari <b style={{color:C.text}}>depan</b>,
        membangun kepercayaan di <b style={{color:C.text}}>tengah</b>, dan mengembangkan orang dari <b style={{color:C.text}}>belakang</b>.
        Anda tidak boleh melewati yang terasa tidak nyaman — tapi Anda boleh mengerjakannya dengan cara Anda sendiri.
      </p>
      <p style={{color:C.mid,fontSize:15.5,lineHeight:1.7,marginTop:12,maxWidth:580}}>
        Butuh sekitar 5 menit. Hasilnya: di mana kekuatan Anda, celah mana yang sedang Anda abaikan,
        dan strategi konkret bagaimana gaya Anda bisa menutup celah itu — tanpa pura-pura jadi orang lain.
      </p>

      <div style={{display:"flex",gap:16,marginTop:28,flexWrap:"wrap"}}>
        {[
          {icon:"◎", label:"20 pertanyaan"},
          {icon:"◎", label:"~5 menit"},
          {icon:"◎", label:"Hasil langsung"},
        ].map(it=>(
          <div key={it.label} style={{display:"flex",alignItems:"center",gap:6,color:C.dim,fontSize:13.5}}>
            <span style={{color:C.green,fontSize:11}}>{it.icon}</span>{it.label}
          </div>
        ))}
      </div>

      <button className="btn" onClick={onStart} style={{
        marginTop:32,background:C.green,color:C.white,
        padding:"14px 30px",borderRadius:8,fontSize:15,fontWeight:600,
      }}>Mulai Profil</button>

      <p style={{color:C.dim,fontSize:12.5,marginTop:16}}>
        Gratis. Tidak perlu akun. Hasil tersimpan di layar ini.
      </p>
    </div>
  );
}

// ── KHD SECTION ───────────────────────────────────────────────────
function SectionKHD({C,khd,setKhd,khdDone,onBack,onNext}){
  const answered = khd.filter(v=>v!==null).length;
  return(
    <div style={{padding:"36px 0 0"}}>
      <div style={{fontSize:11,letterSpacing:3,color:C.green,fontWeight:600}}>BAGIAN 1 — PERILAKU KEPEMIMPINAN</div>
      <h2 className="ff" style={{fontSize:24,fontWeight:600,marginTop:6}}>Seberapa sering ini terjadi?</h2>
      <p style={{color:C.mid,fontSize:14.5,lineHeight:1.6,marginTop:8,marginBottom:28}}>
        Nilai setiap pernyataan berdasarkan kondisi Anda saat ini. Jawab jujur — celah adalah inti dari hasil ini.
      </p>

      {/* progress */}
      <div style={{height:3,background:C.border,borderRadius:3,marginBottom:30}}>
        <div style={{height:"100%",width:`${(answered/12)*100}%`,background:C.green,borderRadius:3,transition:"width .2s"}}/>
      </div>

      {["front","middle","behind"].map(pos=>(
        <div key={pos} style={{marginBottom:32}}>
          <div style={{display:"flex",alignItems:"baseline",gap:8,borderBottom:`1px solid ${C.border}`,paddingBottom:10,marginBottom:4}}>
            <span style={{fontSize:13,fontWeight:600,color:C.green}}>Posisi {KHD[pos].label}</span>
            <span style={{fontSize:12,color:C.dim,fontStyle:"italic"}}>{KHD[pos].jv}</span>
          </div>
          {KHD_ITEMS.filter(it=>it.pos===pos).map((it,idx)=>{
            const globalIdx = KHD_ITEMS.indexOf(it);
            return(
              <div key={idx} style={{borderBottom:`1px solid ${C.border}`,padding:"16px 0"}}>
                <p style={{fontSize:15,lineHeight:1.55,marginBottom:12,color:C.text}}>
                  {globalIdx+1}. {it.t}
                </p>
                <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                  {FREQ.map((f,v)=>{
                    const on=khd[globalIdx]===v;
                    return(
                      <button key={v} className="opt" onClick={()=>{
                        const n=[...khd]; n[globalIdx]=v; setKhd(n);
                      }} style={{
                        flex:"1 1 100px",minWidth:90,padding:"9px 6px",borderRadius:7,
                        border:`1px solid ${on?C.green:C.border}`,
                        background:on?C.greenBg:C.white,
                        color:on?C.green:C.mid,
                        fontSize:12.5,fontWeight:on?600:400,
                      }}>{f}</button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      ))}

      <NavRow C={C} backLabel="Kembali" onBack={onBack}
        nextLabel="Lanjut ke Bagian 2" disabled={!khdDone}
        onNext={onNext} hint={khdDone?"":` ${12-answered} pertanyaan tersisa`}/>
    </div>
  );
}

// ── DISC SECTION ──────────────────────────────────────────────────
function SectionDISC({C,disc,setDisc,discDone,onBack,onNext}){
  const answered = disc.filter(v=>v!==null).length;
  return(
    <div style={{padding:"36px 0 0"}}>
      <div style={{fontSize:11,letterSpacing:3,color:C.green,fontWeight:600}}>BAGIAN 2 — GAYA ALAMI ANDA</div>
      <h2 className="ff" style={{fontSize:24,fontWeight:600,marginTop:6}}>Pilih yang paling mencerminkan Anda.</h2>
      <p style={{color:C.mid,fontSize:14.5,lineHeight:1.6,marginTop:8,marginBottom:28}}>
        Ikuti insting Anda — bukan jawaban yang ideal, tapi yang paling jujur.
      </p>

      <div style={{height:3,background:C.border,borderRadius:3,marginBottom:30}}>
        <div style={{height:"100%",width:`${(answered/8)*100}%`,background:C.green,borderRadius:3,transition:"width .2s"}}/>
      </div>

      {DISC_ITEMS.map((it,i)=>(
        <div key={i} style={{borderBottom:`1px solid ${C.border}`,padding:"18px 0"}}>
          <p style={{fontSize:15,lineHeight:1.5,marginBottom:12}}>{i+1+12}. {it.q}</p>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
            {Object.entries(it.o).map(([k,label])=>{
              const on=disc[i]===k;
              return(
                <button key={k} className="opt" onClick={()=>{
                  const n=[...disc]; n[i]=k; setDisc(n);
                }} style={{
                  textAlign:"left",padding:"12px 14px",borderRadius:7,
                  border:`1px solid ${on?C.green:C.border}`,
                  background:on?C.greenBg:C.white,
                  color:on?C.green:C.text,
                  fontSize:13.5,fontWeight:on?600:400,
                }}>{label}</button>
              );
            })}
          </div>
        </div>
      ))}

      <NavRow C={C} backLabel="Kembali" onBack={onBack}
        nextLabel="Lihat profil saya" disabled={!discDone}
        onNext={onNext} hint={discDone?"":` ${8-answered} pertanyaan tersisa`}/>
    </div>
  );
}

// ── RESULT ────────────────────────────────────────────────────────
function Result({C,result,bandColor,bandBg,onRestart}){
  const {scores,bands,dom} = result;
  const positions = ["front","middle","behind"];
  const weakish   = positions.filter(p=>bands[p]!=="strong");
  const strongs   = positions.filter(p=>bands[p]==="strong");
  const allStrong = strongs.length===3;
  const allWeak   = positions.every(p=>bands[p]==="weak");
  const priority  = [...weakish].sort((a,b)=>scores[a]-scores[b])[0];

  // animated bars
  const [visible, setVisible] = useState([false,false,false]);
  useEffect(()=>{
    const timers = positions.map((_,i)=>setTimeout(()=>{
      setVisible(v=>{const n=[...v];n[i]=true;return n;});
    },i*280+100));
    return ()=>timers.forEach(clearTimeout);
  },[]);

  return(
    <div className="fade-up" style={{padding:"40px 0 0",animation:"fadeUp .4s ease"}}>
      <div style={{fontSize:11,letterSpacing:3,color:C.green,fontWeight:600}}>HASIL PROFIL ANDA</div>

      {/* DISC headline */}
      <h2 className="ff" style={{fontSize:30,fontWeight:700,marginTop:8,lineHeight:1.2}}>
        Anda adalah {DISC_NAME[dom]}.
      </h2>
      <p style={{color:C.mid,fontSize:15,marginTop:6,lineHeight:1.6}}>
        {DISC_TAG[dom]} — {DISC_EDGE[dom]}
      </p>

      {/* KHD bars */}
      <div style={{marginTop:30,background:C.white,border:`1px solid ${C.border}`,borderRadius:12,padding:"22px 22px 12px"}}>
        <div style={{fontSize:12.5,color:C.dim,marginBottom:16,letterSpacing:.5}}>TIGA POSISI KEPEMIMPINAN ANDA</div>
        {positions.map((p,i)=>{
          const pct=Math.round((scores[p]/16)*100);
          const b=bands[p];
          return(
            <div key={p} style={{marginBottom:18,opacity:visible[i]?1:0,transition:"opacity .3s ease"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"baseline",marginBottom:7}}>
                <div>
                  <span style={{fontWeight:600,fontSize:15}}>{KHD[p].label}</span>
                  <span style={{color:C.dim,fontSize:12.5,marginLeft:8}}>{KHD[p].gloss}</span>
                </div>
                <span style={{
                  fontSize:11.5,fontWeight:600,color:bandColor(b),
                  background:bandBg(b),padding:"2px 9px",borderRadius:20,
                }}>{BAND[b]}</span>
              </div>
              <div style={{height:7,background:C.border,borderRadius:4,overflow:"hidden"}}>
                <div className="bar-anim" style={{
                  "--w":`${pct}%`,
                  width:visible[i]?`${pct}%`:"0%",
                  height:"100%",background:bandColor(b),borderRadius:4,
                  transition:"width .6s cubic-bezier(.4,0,.2,1)",
                }}/>
              </div>
              <div style={{fontSize:11,color:C.dim,marginTop:5,fontStyle:"italic"}}>{KHD[p].jv}</div>
            </div>
          );
        })}
      </div>

      {/* Edge affirmation for strong positions */}
      {strongs.length>0 && !allWeak && (
        <div style={{marginTop:24}}>
          <div style={{fontSize:11.5,letterSpacing:2,color:C.green,fontWeight:600,marginBottom:10}}>KEKUATAN ANDA</div>
          {strongs.map(p=>(
            <div key={p} style={{
              background:C.strongBg,border:`1px solid ${C.strong}33`,
              borderRadius:10,padding:"14px 16px",marginBottom:8,
            }}>
              <p style={{fontSize:14.5,lineHeight:1.65,color:C.text}}>
                Anda memimpin kuat dari posisi <b>{KHD[p].label.toLowerCase()}</b> — {KHD[p].gloss.toLowerCase()}.
                Jaga ini; di sinilah Anda menciptakan nilai paling besar.
              </p>
            </div>
          ))}
        </div>
      )}

      {/* All strong */}
      {allStrong && (
        <div style={{marginTop:20,background:C.greenBg,border:`1px solid ${C.strong}44`,borderRadius:12,padding:18}}>
          <div style={{color:C.strong,fontWeight:600,fontSize:14.5,marginBottom:8}}>Kuat di ketiganya — satu pertanyaan penting.</div>
          <p style={{fontSize:14.5,lineHeight:1.65,color:C.text}}>
            Profil lengkap seperti ini jarang — yang membuat satu pertanyaan layak dijawab dengan jujur:
            apakah tim Anda akan menilai Anda dengan cara yang sama? Alasan paling umum ketiganya tinggi
            adalah penilaian diri yang terlalu murah hati. Pilih satu posisi yang paling tidak Anda yakini,
            lalu tanya langsung dua orang di tim Anda. Kalau hasilnya sama, Anda memang benar-benar kuat —
            fokus untuk mendalami, bukan menambal.
          </p>
        </div>
      )}

      {/* Strategy blocks */}
      {!allStrong && (
        <div style={{marginTop:28}}>
          <div style={{fontSize:11.5,letterSpacing:2,color:C.green,fontWeight:600,marginBottom:6}}>
            {allWeak?"MULAI DARI SINI — PRIORITAS UTAMA ANDA":"CELAH ANDA — DAN CARA GAYA ANDA MENUTUPNYA"}
          </div>
          {allWeak && (
            <p style={{fontSize:14,lineHeight:1.65,color:C.mid,marginBottom:12}}>
              Ketiganya masih dalam tahap awal — ini sangat wajar bagi pemimpin yang baru. Jangan coba
              memperbaiki semuanya sekaligus. Mulai dari yang paling terasa hari ini:
            </p>
          )}
          {(allWeak?[priority]:weakish).map(p=>(
            <div key={p} style={{
              background:C.white,border:`1px solid ${C.border}`,
              borderRadius:12,padding:20,marginBottom:12,
            }}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10,flexWrap:"wrap"}}>
                <span style={{fontWeight:700,fontSize:15.5}}>Posisi {KHD[p].label}</span>
                <span style={{
                  fontSize:11.5,fontWeight:600,color:bandColor(bands[p]),
                  background:bandBg(bands[p]),padding:"2px 9px",borderRadius:20,
                }}>{BAND[bands[p]]}</span>
                <span style={{color:C.dim,fontSize:12.5}}>· sebagai {DISC_NAME[dom]}</span>
              </div>
              <p style={{fontSize:14.5,lineHeight:1.7,color:C.text}}>
                {bands[p]==="developing"&&<span style={{color:C.developing,fontWeight:600}}>Anda sudah separuh jalan. </span>}
                {STRATEGY[dom][p]}
              </p>
            </div>
          ))}
          {allWeak && weakish.length>1 && (
            <p style={{fontSize:13,color:C.dim,marginTop:4,fontStyle:"italic"}}>
              Setelah yang pertama terasa terkendali, kembali ke dua yang lain. Satu celah sekaligus — begitu cara yang efektif.
            </p>
          )}
        </div>
      )}

      {/* Book CTA */}
      <div style={{
        marginTop:32,
        background:"linear-gradient(135deg,#EBF5EF,#F5FAF7)",
        border:`1px solid ${C.green}44`,
        borderRadius:14,padding:"24px 22px",
      }}>
        <div style={{fontSize:11,letterSpacing:2,color:C.green,fontWeight:600,marginBottom:8}}>LANGKAH BERIKUTNYA</div>
        <h3 className="ff" style={{fontSize:21,fontWeight:600,lineHeight:1.3}}>
          {allStrong
            ?"Anda sudah melewati dasar. Saatnya memperdalam."
            :`Celah ${KHD[priority].label.toLowerCase()} Anda punya jawaban yang konkret.`}
        </h3>
        <p style={{fontSize:14.5,lineHeight:1.65,color:C.mid,marginTop:10}}>
          {allStrong
            ?"Buku Effortless Leadership membahas cara mempertahankan kekuatan ini saat tekanan naik — dan bagaimana Anda mengangkat orang di sekitar Anda ke level yang sama."
            :`Buku Effortless Leadership menjelaskan framework lengkap di balik profil ini — termasuk bab khusus tentang bagaimana ${DISC_NAME[dom]} menutup celah posisi ${KHD[priority].label.toLowerCase()} tanpa kehilangan gaya alaminya.`}
        </p>
        <div style={{display:"flex",gap:12,marginTop:18,flexWrap:"wrap",alignItems:"center"}}>
          <button className="btn" style={{
            background:C.green,color:C.white,
            padding:"13px 24px",borderRadius:8,fontSize:15,fontWeight:600,
          }}>Dapatkan Bukunya →</button>
          <span style={{fontSize:13,color:C.dim}}>atau ikuti kursus lengkapnya</span>
        </div>
      </div>

      <button className="btn" onClick={onRestart} style={{
        marginTop:20,background:"transparent",color:C.dim,
        border:`1px solid ${C.border}`,padding:"10px 20px",borderRadius:8,fontSize:13.5,
      }}>Ulangi profil</button>
    </div>
  );
}

// ── NAV ROW ───────────────────────────────────────────────────────
function NavRow({C,backLabel,onBack,nextLabel,onNext,disabled,hint}){
  return(
    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",
      marginTop:30,gap:12,flexWrap:"wrap",paddingTop:16,borderTop:`1px solid ${C.border}`}}>
      <button className="btn" onClick={onBack} style={{
        background:C.white,color:C.mid,border:`1px solid ${C.border}`,
        padding:"11px 20px",borderRadius:8,fontSize:14,
      }}>{backLabel}</button>
      <div style={{display:"flex",alignItems:"center",gap:10}}>
        {hint && <span style={{fontSize:12.5,color:C.dim}}>{hint}</span>}
        <button className="btn" disabled={disabled} onClick={onNext} style={{
          background:C.green,color:C.white,border:"none",
          padding:"12px 26px",borderRadius:8,fontSize:14.5,fontWeight:600,
        }}>{nextLabel}</button>
      </div>
    </div>
  );
}
