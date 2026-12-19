var SVC = {
  fc: { n: "Fotokopi hitam putih", p: 300, base: 1, per: 0.12, u: "/lembar" },
  pbw: { n: "Print hitam putih", p: 500, base: 1, per: 0.1, u: "/lembar" },
  pc: { n: "Print warna", p: 1500, base: 1.5, per: 0.3, u: "/lembar" },
  jl: { n: "Jilid spiral", p: 8000, base: 6, per: 0, u: "/jilid", flat: 1 },
};
var HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20],
  LOAD = [2, 4, 6, 8, 10, 7, 4, 5, 9, 8, 5, 3, 2];
var KEY = "printpulse_state",
  mem = null;
function def() {
  return { served: 14, issued: 21, avg: 4, ticket: null, upd: Date.now() };
}
function load() {
  try {
    var r = localStorage.getItem(KEY);
    if (r) return JSON.parse(r);
  } catch (e) {}
  return mem || def();
}
var S = load();
function save() {
  S.upd = Date.now();
  mem = S;
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
  render();
}
var $ = function (i) {
  return document.getElementById(i);
};
function pad(x) {
  return (x < 10 ? "0" : "") + x;
}
function clock(d) {
  return pad(d.getHours()) + "." + pad(d.getMinutes());
}
function plus(m) {
  return new Date(Date.now() + m * 60000);
}
function rp(x) {
  return "Rp" + x.toLocaleString("id-ID");
}
function job() {
  var s = SVC[$("svc").value],
    p = Math.max(1, parseInt($("pg").value) || 1);
  return { m: Math.ceil(s.base + s.per * p), c: s.flat ? s.p : s.p * p, s: s };
}
function waiting() {
  return S.issued - S.served;
}

function render() {
  var w = waiting(),
    wm = w * S.avg,
    cls = w <= 3 ? "ok" : w <= 8 ? "mid" : "bad";
  $("n").textContent = w;
  $("nl").textContent = w == 1 ? "orang menunggu" : "orang menunggu";
  $("pill").className = "pill " + cls;
  $("st").textContent = w <= 3 ? "Sepi" : w <= 8 ? "Cukup ramai" : "Ramai";
  $("advice").textContent =
    w <= 3
      ? "Langsung datang saja, hampir tidak perlu menunggu."
      : w <= 8
        ? "Masih wajar. Ambil nomor online supaya tidak menunggu di toko."
        : "Antrean panjang. Ambil nomor online dulu, lalu datang saat giliran dekat.";
  $("wait").textContent = w ? "sekitar " + wm + " menit" : "tanpa antrean";
  $("serving").textContent = S.served > 0 ? "Nomor " + S.served : "-";
  var a = Math.floor((Date.now() - S.upd) / 60000);
  $("upd").textContent = a < 1 ? "baru saja" : a + " menit lalu";
  $("avg").value = S.avg;
  $("avgv").textContent = S.avg;
  // tiket
  var t = S.ticket,
    h = "";
  if (!t) {
    h =
      '<button type="button" id="take">Ambil nomor antrean</button><p class="mute" style="margin:10px 0 0">Nomor berikutnya: ' +
      (S.issued + 1) +
      "</p>";
  } else {
    var ahead = t - S.served - 1;
    h =
      '<div class="ticket"><div class="mute">Nomor kamu</div><div class="n">' +
      t +
      "</div>";
    if (ahead <= 0) {
      h +=
        '<p style="margin:6px 0 0;font-weight:600">Giliranmu. Silakan ke kasir.</p>';
    } else {
      h +=
        '<p style="margin:6px 0 0">Di depanmu ' +
        ahead +
        " antrean. Perkiraan dipanggil sekitar <b>" +
        clock(plus(ahead * S.avg)) +
        "</b> (" +
        ahead * S.avg +
        " menit lagi).</p>";
    }
    h += "</div>";
    if (ahead > 0 && ahead <= 2)
      h +=
        '<div class="alert">Sebentar lagi giliranmu. Sebaiknya berangkat ke toko sekarang.</div>';
    h +=
      '<div class="row"><button type="button" class="ghost" id="cancel">Batalkan nomor</button></div>';
  }
  $("tbox").innerHTML = h;
  if ($("take"))
    $("take").onclick = function () {
      S.issued++;
      S.ticket = S.issued;
      save();
    };
  if ($("cancel"))
    $("cancel").onclick = function () {
      S.ticket = null;
      save();
    };
  calc();
}

function calc() {
  var j = job(),
    w = waiting() * S.avg,
    fin = Math.max(0, w) + j.m;
  $("est").innerHTML =
    "Pengerjaan sekitar <b>" +
    j.m +
    " menit</b>, biaya sekitar <b>" +
    rp(j.c) +
    "</b>.<br>Jika datang sekarang, selesai sekitar <b>" +
    clock(plus(fin)) +
    "</b> (" +
    fin +
    " menit).";
  var dl = $("dl").value,
    tr = Math.max(0, parseInt($("tr").value) || 0);
  if (!dl) {
    $("plan").textContent = "Isi jam deadline dulu.";
    return;
  }
  var p = dl.split(":"),
    d = new Date();
  d.setHours(+p[0], +p[1], 0, 0);
  var total = Math.max(tr, w) + j.m,
    done = plus(total),
    slack = Math.round((d - done) / 60000),
    leave = new Date(d.getTime() - (10 + total) * 60000);
  var msg, col;
  if (slack >= 15) {
    msg =
      "Aman. Kamu selesai sekitar " +
      clock(done) +
      ", sisa waktu " +
      slack +
      " menit.";
    col = "var(--ok)";
  } else if (slack >= 0) {
    msg =
      "Mepet. Selesai sekitar " +
      clock(done) +
      ", sisa " +
      slack +
      " menit saja. Ambil nomor online sekarang.";
    col = "var(--mid)";
  } else {
    msg =
      "Berisiko telat " +
      -slack +
      " menit. Ambil nomor online sekarang, atau cari toko lain yang lebih sepi.";
    col = "var(--bad)";
  }
  $("plan").innerHTML =
    '<b style="color:' +
    col +
    '">' +
    msg +
    '</b><br><span class="mute">Berangkat paling lambat ' +
    clock(leave) +
    " dengan cadangan 10 menit, jika antrean seperti sekarang.</span>";
}

function chart() {
  var max = Math.max.apply(null, LOAD),
    hr = new Date().getHours(),
    low = -1,
    lv = 99;
  LOAD.forEach(function (v, i) {
    if (HOURS[i] >= 9 && HOURS[i] <= 19 && v < lv) {
      lv = v;
      low = i;
    }
  });
  $("bestsub").textContent =
    "Pola contoh: biasanya paling lengang sekitar jam " +
    pad(HOURS[low]) +
    ".00 (hijau). Biru adalah jam sekarang.";
  $("bars").innerHTML = HOURS.map(function (x, i) {
    return (
      '<div class="' +
      (x == hr ? "now" : i == low ? "low" : "") +
      '"><span style="height:' +
      Math.round((LOAD[i] / max) * 100) +
      '%"></span>' +
      x +
      "</div>"
    );
  }).join("");
}

// Pemilihan dokumen untuk prototype (belum mengirim file ke server/toko).
var fileCetak = $("fileCetak");
var namaFile = $("namaFile");
if (fileCetak && namaFile) {
  fileCetak.addEventListener("change", function () {
    var file = fileCetak.files && fileCetak.files[0];
    if (!file) {
      namaFile.textContent = "Belum ada dokumen dipilih.";
      return;
    }
    var allowed = /\.(pdf|doc|docx)$/i.test(file.name);
    if (!allowed) {
      fileCetak.value = "";
      namaFile.textContent = "Format belum didukung. Pilih file PDF, DOC, atau DOCX.";
      return;
    }
    namaFile.textContent = "Dokumen dipilih: " + file.name + " (" + (file.size / 1024 / 1024).toFixed(2) + " MB).";
  });
}

(function init() {
  var o = "";
  for (var k in SVC) o += '<option value="' + k + '">' + SVC[k].n + "</option>";
  $("svc").innerHTML = o;
  var r = "";
  for (var k2 in SVC)
    r +=
      "<tr><td>" +
      SVC[k2].n +
      "</td><td>" +
      rp(SVC[k2].p) +
      SVC[k2].u +
      "</td></tr>";
  $("prices").innerHTML = r;
  ["svc", "pg", "dl", "tr"].forEach(function (i) {
    $(i).addEventListener("input", calc);
  });
  $("next").onclick = function () {
    if (S.served < S.issued) {
      S.served++;
      save();
    }
  };
  $("walk").onclick = function () {
    S.issued++;
    save();
  };
  $("rush").onclick = function () {
    S.issued += 10;
    save();
  };
  $("reset").onclick = function () {
    S = def();
    save();
  };
  $("avg").oninput = function () {
    S.avg = +this.value;
    save();
  };
  var th = document.documentElement,
    dark = false;
  $("theme").onclick = function () {
    dark = !dark;
    th.setAttribute("data-theme", dark ? "dark" : "light");
    this.textContent = dark ? "Mode terang" : "Mode gelap";
  };
  window.addEventListener("storage", function (e) {
    if (e.key == KEY) {
      S = load();
      render();
    }
  });
  setInterval(render, 30000);
  chart();
  render();
})();
