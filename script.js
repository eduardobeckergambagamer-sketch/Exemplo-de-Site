document.addEventListener('DOMContentLoaded', function () {
  AOS.init({ once: true, duration: 900, easing: 'ease-out-cubic' });

  const dateInput = document.getElementById('dateInput');
  const timeSelect = document.getElementById('timeSelect');
  const bookingForm = document.getElementById('bookingForm');
  const heroTilt = document.getElementById('heroTilt');

  const formatDate = (date) => date.toISOString().split('T')[0];
  const today = new Date();
  dateInput.min = formatDate(today);

  const scheduleRanges = {
    weekday: { start: 8, end: 21, step: 15 },
    sunday: { start: 9, end: 14.5, step: 15 }
  };

  const pad = (value) => String(value).padStart(2, '0');

  function buildTimeOptions(selectedDate) {
    timeSelect.innerHTML = '';
    const date = new Date(selectedDate + 'T00:00:00');
    if (isNaN(date.valueOf())) return;

    const isSunday = date.getDay() === 0;
    const schedule = isSunday ? scheduleRanges.sunday : scheduleRanges.weekday;
    const now = new Date();
    let current = new Date(date);
    current.setHours(Math.floor(schedule.start), (schedule.start % 1) * 60, 0, 0);

    const todaySelected = formatDate(date) === formatDate(now);
    if (todaySelected) {
      const minTime = new Date(now.getTime() + 60 * 60 * 1000);
      if (minTime > current) current = minTime;
    }

    while (current.getHours() + current.getMinutes() / 60 <= schedule.end + 0.001) {
      const hour = current.getHours();
      const minute = current.getMinutes();
      const total = hour + minute / 60;
      if (total > schedule.end - 0.001) break;
      const optionText = `${pad(hour)}:${pad(minute)}`;
      const option = document.createElement('option');
      option.value = optionText;
      option.textContent = optionText;
      timeSelect.appendChild(option);
      current.setMinutes(current.getMinutes() + schedule.step);
    }

    if (!timeSelect.children.length) {
      const option = document.createElement('option');
      option.textContent = 'Sem horários disponíveis';
      option.disabled = true;
      timeSelect.appendChild(option);
    }
  }

  function adjustDateMin() {
    const now = new Date();
    dateInput.min = formatDate(now);
    if (new Date(dateInput.value) < now) {
      dateInput.value = formatDate(now);
    }
  }

  dateInput.addEventListener('change', function () {
    buildTimeOptions(this.value);
  });

  setTimeout(() => {
    if (!dateInput.value) {
      dateInput.value = formatDate(today);
    }
    buildTimeOptions(dateInput.value);
  }, 10);

  bookingForm.addEventListener('submit', function (event) {
    event.preventDefault();
    const name = document.getElementById('clientName').value.trim();
    const service = document.getElementById('serviceSelect').value;
    const date = dateInput.value;
    const time = timeSelect.value;
    const barber = document.getElementById('barberSelect').value;

    if (!name || !date || !time || !service || !barber) {
      alert('Por favor, preencha todos os campos.');
      return;
    }

    const now = new Date();
    const requested = new Date(`${date}T${time}:00`);
    const diffMs = requested - now;
    const diffMinutes = diffMs / 60000;
    if (diffMinutes < 60) {
      alert('Agendamentos precisam ser feitos com pelo menos 1 hora de antecedência.');
      return;
    }

    const protocol = `EXM2026-${Math.random().toString(36).slice(2, 5).toUpperCase()}${Math.floor(Math.random() * 90 + 10)}`;
    const message = `💈 BARBEARIA EXEMPLO - PEDIDO DE RESERVA 💈\nProtocolo: ${protocol}\nCliente: ${name}\nServiço: ${service}\nData/Hora: ${date} às ${time}\nBarbeiro: ${barber}\nQuero ver os preços de sites e seus tipos.`;
    const encoded = encodeURIComponent(message);
    window.location.href = `https://api.whatsapp.com/send?phone=5541987864329&text=${encoded}`;
  });

  setInterval(adjustDateMin, 60000);

  if (heroTilt) {
    const heroTiltInner = heroTilt.querySelector('.hero-tilt-inner');
    heroTilt.style.pointerEvents = 'auto';
    heroTilt.style.willChange = 'transform';

    let frameId = null;
    const updateHeroTilt = (event) => {
      if (frameId) cancelAnimationFrame(frameId);
      frameId = requestAnimationFrame(() => {
        const rect = heroTilt.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 52;
        const rotateX = -(y - 0.5) * 52;
        const translateX = (x - 0.5) * 16;
        const translateY = (y - 0.5) * 16;
        const glareX = 50 + (x - 0.5) * 70;
        const glareY = 40 + (y - 0.5) * 50;

        heroTilt.style.transform = `perspective(1000px) translateX(${translateX}px) translateY(${translateY}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.08)`;
        heroTilt.style.setProperty('--glare-x', `${glareX}%`);
        heroTilt.style.setProperty('--glare-y', `${glareY}%`);

        if (heroTiltInner) {
          heroTiltInner.style.transform = `translateZ(20px)`;
        }
      });
    };

    const resetHeroTilt = () => {
      if (frameId) cancelAnimationFrame(frameId);
      heroTilt.style.transform = 'perspective(1000px) translateX(0px) translateY(0px) rotateX(0deg) rotateY(0deg) scale(1)';
      heroTilt.style.setProperty('--glare-x', '50%');
      heroTilt.style.setProperty('--glare-y', '40%');

      if (heroTiltInner) {
        heroTiltInner.style.transform = 'translateZ(0px)';
      }
    };

    heroTilt.addEventListener('mousemove', updateHeroTilt);
    heroTilt.addEventListener('mouseleave', resetHeroTilt);
    heroTilt.addEventListener('mouseenter', updateHeroTilt);
  }

  if (window.framerMotion) {
    const { animate } = window.framerMotion;
    const highlight = document.querySelector('.btn-gold');
    animate(highlight, { boxShadow: ['0 16px 35px rgba(212,175,55,0.24)', '0 20px 45px rgba(212,175,55,0.32)', '0 16px 35px rgba(212,175,55,0.24)'] }, { duration: 3, repeat: Infinity });
  }
});
