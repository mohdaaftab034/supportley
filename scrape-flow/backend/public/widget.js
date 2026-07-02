(function () {
  'use strict';

  var SCRIPT = document.currentScript;
  if (!SCRIPT) {
    var scripts = document.querySelectorAll('script[src*="widget.js"], script[data-chatbot-id]');
    SCRIPT = scripts[scripts.length - 1];
  }
  if (!SCRIPT) {
    console.error('[SupportLey] Could not locate widget script tag');
    return;
  }

  var CHATBOT_ID = SCRIPT.getAttribute('data-chatbot-id');
  if (!CHATBOT_ID) {
    console.error('[SupportLey] Missing data-chatbot-id attribute');
    return;
  }

  var API_BASE = SCRIPT.getAttribute('data-api-base') || 'http://localhost:5000/api';

  var CONFIG_URL = API_BASE + '/widget/' + encodeURIComponent(CHATBOT_ID) + '/config';
  var MESSAGE_URL = API_BASE + '/widget/' + encodeURIComponent(CHATBOT_ID) + '/message';
  var LEAD_URL = API_BASE + '/widget/' + encodeURIComponent(CHATBOT_ID) + '/lead';

  var SHORT_ID = CHATBOT_ID.slice(0, 8);
  var WIDGET_ID = 'sl-' + SHORT_ID;
  var STORAGE_KEY = 'sl_conv_' + SHORT_ID;

  var state = {
    config: null,
    conversationId: null,
    isOpen: false,
    messages: [],
    leadCaptured: false,
    awaitingLead: false,
    socket: null,
  };

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function quoteFont(f) {
    return String(f).split(',').map(function (part) {
      var p = part.trim();
      if (!p || (p.charAt(0) === '"' && p.charAt(p.length - 1) === '"')) return p;
      if (p.charAt(0) === "'" && p.charAt(p.length - 1) === "'") return p;
      if (/\s/.test(p)) return '"' + p + '"';
      return p;
    }).join(', ');
  }

  function injectStyles(css) {
    var s = document.createElement('style');
    s.id = WIDGET_ID + '-styles';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function removeEl(id) {
    var el = document.getElementById(id);
    if (el) el.remove();
  }

  function scrollBottom(el) {
    requestAnimationFrame(function () {
      el.scrollTop = el.scrollHeight;
    });
  }

  function showError(msg) {
    console.error('[SupportLey] ' + msg);
    var errId = WIDGET_ID + '-error';
    var existing = document.getElementById(errId);
    if (existing) existing.remove();
    var isRight = 'right';
    if (state.config && state.config.appearance && state.config.appearance.position) {
      isRight = state.config.appearance.position !== 'bottom-left' ? 'right' : 'left';
    }
    var err = document.createElement('div');
    err.id = errId;
    err.style.cssText = 'position:fixed;bottom:24px;' + isRight + ':24px;background:#fee2e2;color:#991b1b;padding:12px 16px;border-radius:8px;font-size:12px;font-family:monospace;z-index:999999;max-width:340px;box-shadow:0 4px 12px rgba(0,0,0,0.1);line-height:1.4;';
    err.innerHTML = '\u26A0\uFE0F <strong>SupportLey:</strong> ' + esc(msg) + ' <button id="' + errId + '-dismiss" style="background:none;border:none;color:#991b1b;cursor:pointer;margin-left:8px;font-size:14px;">\u2715</button>';
    document.body.appendChild(err);
    document.getElementById(errId + '-dismiss').onclick = function () { err.remove(); };
  }

  function loadConfig() {
    return fetch(CONFIG_URL + (CONFIG_URL.indexOf('?') > -1 ? '&' : '?') + '_t=' + Date.now())
      .then(function (r) {
        if (!r.ok) return r.json().then(function (j) { throw new Error(j.error || 'HTTP ' + r.status); });
        return r.json();
      })
      .then(function (json) {
        var data = json.data || json;
        if (data) {
          state.config = data;
          return data;
        }
        throw new Error('Empty config response');
      })
      .catch(function (err) {
        console.error('[SupportLey] Config load failed:', err.message);
        return null;
      });
  }

  function sendMessageToAPI(text) {
    var body = { message: text };
    if (state.conversationId) body.conversationId = state.conversationId;

    return fetch(MESSAGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var data = json.data || json;
        if (data && data.conversationId) {
          var prevId = state.conversationId;
          state.conversationId = data.conversationId;
          try { sessionStorage.setItem(STORAGE_KEY, data.conversationId); } catch(e) {}
          setupSocket(prevId && prevId !== data.conversationId);
        }
        if (data && data.autoReplyDisabled) {
          return null; // Don't show AI reply, keep typing indicator
        }
        if (data && data.reply) {
          return data.reply;
        }
        return 'Sorry, I could not process that.';
      })
      .catch(function () {
        return 'Network error. Please check your connection.';
      });
  }

  function loadSocketIoScript(callback) {
    if (window.io) return callback();
    var s = document.createElement('script');
    s.src = 'https://cdn.socket.io/4.7.4/socket.io.min.js';
    s.onload = callback;
    s.onerror = function() {
      console.error('[SupportLey] Failed to load Socket.io from CDN. Real-time updates will not work.');
    };
    document.head.appendChild(s);
  }

  function setupSocket(forceReconnect) {
    if (!state.conversationId) return;
    // If we already have a connected socket, don't recreate (unless forced)
    if (state.socket && state.socket.connected && !forceReconnect) return;
    // Close any stale/disconnected socket so we can start fresh
    if (state.socket) { try { state.socket.close(); } catch(e) {} state.socket = null; }
    loadSocketIoScript(function() {
      var socketUrl = API_BASE.replace(/\/api$/, '');
      state.socket = window.io(socketUrl, {
        transports: ['websocket', 'polling'],
        auth: { widgetToken: state.conversationId },
      });

      state.socket.on('connect_error', function(err) {
        console.error('[SupportLey] Socket connection error:', err.message);
      });

      state.socket.on('connect', function() {
        console.log('[SupportLey] Socket connected, joined room:', 'conversation:' + state.conversationId);
      });

      state.socket.onAny(function(eventName) {
        console.log('[SupportLey] Socket event received:', eventName);
      });

      // Agent is typing in dashboard
      state.socket.on('agent:typing', function() {
        if (window._slShowTyping) window._slShowTyping();
      });

      // Agent stopped typing
      state.socket.on('agent:typing:stop', function() {
        if (window._slRemoveTyping) window._slRemoveTyping();
      });

      // Agent sent a reply → clear dots + show message
      state.socket.on('message:agent', function(data) {
        if (window._slRemoveTyping) window._slRemoveTyping();
        if (window._slAddMessage && data.content) window._slAddMessage(data.content, 'bot');
      });

      // Bot sent an AI reply → clear dots + show message
      state.socket.on('message:bot', function(data) {
        if (window._slRemoveTyping) window._slRemoveTyping();
        if (window._slAddMessage && data.content) window._slAddMessage(data.content, 'bot');
      });

      // Bot was paused by agent → keep dots (waiting for human)
      state.socket.on('bot:paused', function() {
        // Keep typing indicator — agent will respond via message:agent
      });
    });
  }

  function submitLeadToAPI(formData) {
    var payload = { conversationId: state.conversationId };
    for (var key in formData) {
      if (formData.hasOwnProperty(key)) payload[key] = formData[key];
    }
    var cs = state.config;
    if (cs && cs.behavior && cs.behavior.leadFields) {
      payload.customFields = {};
      cs.behavior.leadFields.forEach(function (f) {
        var val = formData[f.key || f.id];
        if (val) payload.customFields[f.key || f.id] = val;
      });
    }
    return fetch(LEAD_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(function (r) { return r.json(); });
  }

  /* ── Build widget UI ──────────────────────────────────────── */
  function buildWidget(data) {
    var cfg = data.appearance || {};
    var beh = data.behavior || {};
    var isDev = data.isDevMode === true;
    var botName = data.botName || cfg.botName || beh.botName || 'Support';

    /* ── Extract ALL appearance fields ─────────────────────────── */
    var primaryColor         = cfg.primaryColor         || '#6366f1';
    var accentColor          = cfg.accentColor          || '#4f46e5';
    var bgColor              = cfg.bgColor              || '#ffffff';
    var textColor            = cfg.textColor            || '#1e293b';
    var userBubble           = cfg.userBubbleColor      || '#6366f1';
    var userBubbleText       = cfg.userBubbleTextColor  || '#ffffff';
    var botBubble            = cfg.botBubbleColor       || '#f1f5f9';
    var headerBgColor        = cfg.headerBgColor        || '';
    var headerTextColor      = cfg.headerTextColor      || '';
    var launcherIconColor    = cfg.launcherIconColor    || '#ffffff';
    var messagesBgColor      = cfg.messagesBgColor      || '#f8fafc';
    var inputBgColor         = cfg.inputBgColor         || '#f8fafc';
    var inputBorderColor     = cfg.inputBorderColor     || '#e2e8f0';
    var inputPlaceholderColor= cfg.inputPlaceholderColor|| '#94a3b8';
    var sendBtnIconColor     = cfg.sendBtnIconColor     || '#ffffff';
    var footerBorderColor    = cfg.footerBorderColor    || '#f1f5f9';
    var poweredByTextColor   = cfg.poweredByTextColor   || '#cbd5e1';
    var typingIndicatorColor = cfg.typingIndicatorColor || '#94a3b8';
    var scrollbarColor       = cfg.scrollbarColor       || '#e2e8f0';

    var shape          = cfg.shape          || 'rounded';
    var launcherSize   = cfg.launcherSize   || 56;
    var windowWidth    = cfg.windowWidth    || 380;
    var windowHeight   = cfg.windowHeight   || 600;
    var messageRadius  = cfg.messageRadius  || 12;
    var fontFamily     = quoteFont(cfg.fontFamily     || '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif');
    var fontSize       = cfg.fontSize       || 14;

    var scriptPos      = (SCRIPT.getAttribute('data-position') || '').trim();
    var position       = cfg.position || scriptPos || 'bottom-right';
    var offsetX        = cfg.offsetX        || 20;
    var offsetY        = cfg.offsetY        || 20;
    var zIdx           = cfg.zIndex         || 9999;

    var botAvatar      = cfg.botAvatar      || null;
    var onlineStatus   = cfg.onlineStatus   || 'online';
    var theme          = cfg.theme          || 'modern';

    var welcomeMsg     = cfg.welcomeMessage || 'Hi! How can I help you today?';
    var showWelcome    = cfg.showWelcome     !== false;
    var showBefore     = cfg.showBeforeFirstMessage !== false;
    var prompts        = cfg.suggestedPrompts || [];

    var showBranding   = cfg.showBranding    !== false;
    var pulseAnim      = cfg.pulseAnimation  !== false;
    var brandingUrl    = data.brandingUrl    || 'https://www.supportley.ai';

    /* ── Lead capture fields ─────────────────────────────────── */
    var collectLeads   = beh.collectLeads === true;
    var leadTiming     = beh.leadTiming || 'never';
    var leadFields     = beh.leadFields || [];

    /* ── Compute derived CSS values ──────────────────────────── */
    var isRound    = shape === 'pill';
    var isSquare   = shape === 'square';
    var launcherRad = isRound ? '50%' : isSquare ? '8px' : (Math.min(messageRadius + 4, 16)) + 'px';
    var windowRad  = isRound ? '16px' : isSquare ? '6px' : messageRadius + 'px';
    var msgRad     = isRound ? '20px' : isSquare ? '4px' : messageRadius + 'px';
    var headerRad  = isRound ? windowRad : isSquare ? '6px 6px 0 0' : messageRadius + 'px ' + messageRadius + 'px 0 0';

    var isRight = position !== 'bottom-left';
    var posX = isRight ? 'right:' + offsetX + 'px;' : 'left:' + offsetX + 'px;';
    var launcherBottom = 'bottom:' + offsetY + 'px;';
    var windowBottom = 'bottom:' + (offsetY + launcherSize + 12) + 'px;';
    var headerTopRad = isSquare ? '6px 6px 0 0' : windowRad + ' ' + windowRad + ' 0 0';

    /* ── Theme-based header style (overridable) ────────────────── */
    var headerBg;
    var headerColor = '#ffffff';
    if (headerBgColor) {
      headerBg = 'background:' + headerBgColor + ';';
    } else if (theme === 'bold') {
      headerBg = 'background:linear-gradient(135deg,' + primaryColor + ',' + accentColor + ');';
    } else if (theme === 'glass') {
      headerBg = 'background:rgba(255,255,255,0.85);backdrop-filter:blur(16px);';
      headerColor = textColor;
    } else {
      headerBg = 'background:' + primaryColor + ';';
    }
    if (headerTextColor) { headerColor = headerTextColor; }

    /* ── Online status dot color ──────────────────────────────── */
    var statusColor;
    if (onlineStatus === 'online') statusColor = '#4ade80';
    else if (onlineStatus === 'away') statusColor = '#fbbf24';
    else if (onlineStatus === 'offline') statusColor = '#94a3b8';
    else statusColor = ''; // hidden — no dot

    /* ── Avatar HTML ───────────────────────────────────────────── */
    var avatarHtml;
    if (botAvatar && botAvatar.length > 0) {
      if (botAvatar.indexOf('http') === 0 || botAvatar.indexOf('data:') === 0) {
        avatarHtml = '<img src="' + esc(botAvatar) + '" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;">';
      } else {
        avatarHtml = esc(botAvatar);
      }
    } else {
      avatarHtml = esc(botName.charAt(0).toUpperCase());
    }

    /* ── Inject dynamic CSS ───────────────────────────────────── */
    var css = '';
    css += '@keyframes ' + WIDGET_ID + '-pulse{0%{transform:scale(1);opacity:0.4}50%{opacity:0.15}100%{transform:scale(1.8);opacity:0}}';
    css += '@keyframes ' + WIDGET_ID + '-fade{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}';
    css += '@keyframes ' + WIDGET_ID + '-bounce{0%,80%,100%{transform:scale(0.7);opacity:0.5}40%{transform:scale(1);opacity:1}}';
    css += '@keyframes ' + WIDGET_ID + '-slideup{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}';

    css += '#' + WIDGET_ID + '-container{' +
      'position:fixed;' + launcherBottom + posX +
      'display:flex;flex-direction:column-reverse;' +
      'align-items:' + (isRight ? 'flex-end' : 'flex-start') + ';' +
      'gap:12px;z-index:' + zIdx + ';' +
      'pointer-events:none;' +
    '}';
    css += '#' + WIDGET_ID + '-launcher{' +
      'width:' + launcherSize + 'px;height:' + launcherSize + 'px;' +
      'border-radius:' + launcherRad + ';' +
      'background:' + primaryColor + ';' +
      'border:none;cursor:pointer;' +
      'box-shadow:0 4px 16px rgba(0,0,0,0.2);' +
      'display:flex;align-items:center;justify-content:center;' +
      'pointer-events:auto;' +
      'transition:transform .2s ease,box-shadow .2s ease;' +
    '}';
    css += '#' + WIDGET_ID + '-launcher:hover{transform:scale(1.08);box-shadow:0 6px 24px rgba(0,0,0,0.3);}';
    css += '#' + WIDGET_ID + '-launcher svg{width:26px;height:26px;fill:' + launcherIconColor + ';}';
    if (pulseAnim) {
      css += '#' + WIDGET_ID + '-pulse-ring{' +
        'position:absolute;inset:0;border-radius:' + launcherRad + ';' +
        'background:' + primaryColor + ';' +
        'animation:' + WIDGET_ID + '-pulse 2s ease-in-out infinite;' +
        'pointer-events:none;' +
      '}';
    }
    css += '#' + WIDGET_ID + '-window{' +
      'width:' + windowWidth + 'px;' +
      'height:' + windowHeight + 'px;' +
      'max-height:calc(100vh - ' + (offsetY + launcherSize + 36) + 'px);' +
      'background:' + bgColor + ';' +
      'border-radius:' + windowRad + ';' +
      'box-shadow:0 8px 40px rgba(0,0,0,0.18);' +
      'display:none;flex-direction:column;overflow:hidden;' +
      'position:relative;' +
      'pointer-events:auto;' +
      'font-family:' + fontFamily + ';' +
      'font-size:' + fontSize + 'px;' +
    '}';
    css += '#' + WIDGET_ID + '-window.open{display:flex;}';
    css += '@media(max-width:480px){' +
      '#' + WIDGET_ID + '-window.open{position:fixed;top:0;left:0;right:0;bottom:0;' +
      'width:100vw!important;height:100vh!important;max-height:100vh!important;' +
      'border-radius:0!important;z-index:' + zIdx + ';}' +
      '#' + WIDGET_ID + '-window.open~' + '#' + WIDGET_ID + '-launcher{display:none;}' +
    '}';

    css += '#' + WIDGET_ID + '-header{' +
      headerBg +
      'padding:14px 16px;display:flex;align-items:center;gap:10px;flex-shrink:0;' +
      'border-radius:' + headerTopRad + ';' +
      'font-family:inherit;font-size:inherit;color:' + headerColor + ';' +
    '}';
    css += '#' + WIDGET_ID + '-header-avatar{' +
      'width:36px;height:36px;border-radius:50%;' +
      'background:' + (theme === 'glass' ? primaryColor + '22' : 'rgba(255,255,255,0.2)') + ';' +
      'display:flex;align-items:center;justify-content:center;' +
      'font-weight:600;font-size:' + (fontSize - 2) + 'px;' +
      'color:' + headerColor + ';' +
      'font-family:inherit;' +
      'flex-shrink:0;overflow:hidden;' +
    '}';
    css += '#' + WIDGET_ID + '-header-avatar img{width:100%;height:100%;object-fit:cover;}';
    css += '#' + WIDGET_ID + '-header-info{flex:1;min-width:0;}';
    css += '#' + WIDGET_ID + '-header-name{font-family:inherit;font-size:' + (fontSize + 1) + 'px;font-weight:600;margin:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}';
    css += '#' + WIDGET_ID + '-header-status{font-family:inherit;font-size:' + (fontSize - 2) + 'px;margin:2px 0 0;display:flex;align-items:center;gap:4px;opacity:0.85;}';
    if (statusColor) {
      css += '#' + WIDGET_ID + '-header-status::before{content:"";width:6px;height:6px;border-radius:50%;background:' + statusColor + ';display:inline-block;}';
    } else {
      css += '#' + WIDGET_ID + '-header-status::before{display:none;}';
    }
    css += '#' + WIDGET_ID + '-close{' +
      'background:rgba(255,255,255,0.2);border:none;border-radius:6px;' +
      'width:28px;height:28px;cursor:pointer;color:inherit;font-family:inherit;font-size:' + (fontSize + 2) + 'px;' +
      'display:flex;align-items:center;justify-content:center;flex-shrink:0;' +
      'transition:background .15s;' +
    '}';
    css += '#' + WIDGET_ID + '-close:hover{background:rgba(255,255,255,0.35);}';
    css += '#' + WIDGET_ID + '-messages{flex:1;overflow-y:auto;padding:14px 14px 8px;display:flex;flex-direction:column;gap:8px;font-family:inherit;font-size:inherit;background:' + messagesBgColor + ';}';
    css += '#' + WIDGET_ID + '-messages::-webkit-scrollbar{width:4px;}';
    css += '#' + WIDGET_ID + '-messages::-webkit-scrollbar-thumb{background:' + scrollbarColor + ';border-radius:4px;}';

    css += '.sl-msg{display:flex;align-items:flex-end;gap:6px;max-width:88%;animation:' + WIDGET_ID + '-fade .2s ease;}';
    css += '.sl-msg.user{align-self:flex-end;flex-direction:row-reverse;}';
    css += '.sl-msg.bot{align-self:flex-start;}';
    css += '.sl-bubble{padding:9px 13px;border-radius:' + msgRad + ';font-family:inherit;font-size:' + (fontSize - 1) + 'px;line-height:1.5;word-break:break-word;}';
    css += '.sl-msg.bot .sl-bubble{background:#ffffff;color:' + textColor + ';box-shadow:0 1px 4px rgba(0,0,0,0.06);}';
    css += '.sl-msg.user .sl-bubble{background:' + userBubble + ';color:' + userBubbleText + ';}';
    css += '.sl-avatar-small{' +
      'width:24px;height:24px;border-radius:50%;' +
      'background:' + primaryColor + '1A;' +
      'display:flex;align-items:center;justify-content:center;' +
      'font-family:inherit;font-size:' + (fontSize - 2) + 'px;font-weight:600;color:' + primaryColor + ';' +
      'flex-shrink:0;overflow:hidden;' +
    '}';
    css += '.sl-avatar-small img{width:100%;height:100%;object-fit:cover;}';
    css += '.sl-typing{display:flex;align-items:center;gap:4px;padding:9px 13px;background:white;box-shadow:0 1px 4px rgba(0,0,0,0.06);border-radius:' + msgRad + ';}';
    css += '.sl-typing span{width:6px;height:6px;border-radius:50%;background:' + typingIndicatorColor + ';animation:' + WIDGET_ID + '-bounce 1.2s infinite;}';
    css += '.sl-typing span:nth-child(2){animation-delay:.2s;}';
    css += '.sl-typing span:nth-child(3){animation-delay:.4s;}';

    css += '#' + WIDGET_ID + '-footer{padding:10px 14px;font-family:inherit;font-size:inherit;background:' + bgColor + ';border-top:1px solid ' + footerBorderColor + ';display:flex;align-items:flex-end;gap:8px;flex-shrink:0;}';
    css += '#' + WIDGET_ID + '-input{' +
      'flex:1;border:1.5px solid ' + inputBorderColor + ';border-radius:10px;' +
      'padding:9px 12px;font-size:' + (fontSize - 1) + 'px;resize:none;outline:none;font-family:inherit;' +
      'max-height:100px;min-height:38px;line-height:1.4;color:' + textColor + ';background:' + inputBgColor + ';' +
      'transition:border-color .15s,background .15s;box-sizing:border-box;' +
    '}';
    css += '#' + WIDGET_ID + '-input:focus{border-color:' + primaryColor + ';background:' + inputBgColor + ';}';
    css += '#' + WIDGET_ID + '-input::placeholder{color:' + inputPlaceholderColor + ';font-family:inherit;}';
    css += '#' + WIDGET_ID + '-send{' +
      'width:36px;height:36px;border-radius:10px;background:' + primaryColor + ';border:none;cursor:pointer;' +
      'display:flex;align-items:center;justify-content:center;flex-shrink:0;opacity:0.4;transition:opacity .15s;' +
    '}';
    css += '#' + WIDGET_ID + '-send.active{opacity:1;}';
    css += '#' + WIDGET_ID + '-send svg{width:16px;height:16px;fill:' + sendBtnIconColor + ';}';
    css += '#' + WIDGET_ID + '-powered{text-align:center;font-family:inherit;font-size:' + (fontSize - 4) + 'px;color:' + poweredByTextColor + ';padding:6px 0 8px;background:' + bgColor + ';flex-shrink:0;display:' + (showBranding ? 'block' : 'none') + ';}';
    css += '#' + WIDGET_ID + '-powered a{font-family:inherit;color:inherit;text-decoration:none;}';
    css += '#' + WIDGET_ID + '-powered a:hover{text-decoration:underline;color:' + poweredByTextColor + ';}';

    /* ── Suggested prompts styles ─────────────────────────────── */
    css += '#' + WIDGET_ID + '-prompts{font-family:inherit;font-size:inherit;display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:4px 0 8px 30px;animation:' + WIDGET_ID + '-slideup .3s ease;}';
    css += '#' + WIDGET_ID + '-prompts button{' +
      'background:white;border:1px solid ' + primaryColor + '33;' +
      'color:' + primaryColor + ';border-radius:' + msgRad + ';padding:7px 12px;' +
      'font-family:inherit;font-size:' + (fontSize - 2) + 'px;cursor:pointer;text-align:left;' +
      'transition:all .15s;outline:none;' +
      'box-shadow:0 1px 3px rgba(0,0,0,0.04);' +
    '}';
    css += '#' + WIDGET_ID + '-prompts button:hover{background:' + primaryColor + '0D;border-color:' + primaryColor + '66;}';

    /* ── Lead form styles ─────────────────────────────────────── */
    css += '#' + WIDGET_ID + '-lead-overlay{' +
      'position:absolute;inset:0;background:' + bgColor + ';' +
      'display:none;flex-direction:column;align-items:center;justify-content:center;' +
      'padding:24px 20px;z-index:1;border-radius:' + windowRad + ';' +
      'animation:' + WIDGET_ID + '-fade .25s ease;' +
    '}';
    css += '#' + WIDGET_ID + '-lead-overlay.open{display:flex;}';
    css += '#' + WIDGET_ID + '-lead-title{font-size:16px;font-weight:700;color:' + textColor + ';margin-bottom:4px;}';
    css += '#' + WIDGET_ID + '-lead-sub{font-size:12px;color:#64748b;margin-bottom:16px;}';
    css += '#' + WIDGET_ID + '-lead-form{width:100%;max-width:300px;display:flex;flex-direction:column;gap:10px;}';
    css += '#' + WIDGET_ID + '-lead-form label{font-size:11px;font-weight:600;color:' + textColor + ';margin-bottom:2px;display:block;}';
    css += '#' + WIDGET_ID + '-lead-form input, #' + WIDGET_ID + '-lead-form select{' +
      'width:100%;padding:8px 10px;border:1.5px solid #e2e8f0;border-radius:8px;' +
      'font-size:13px;outline:none;box-sizing:border-box;' +
      'transition:border-color .15s;background:#f8fafc;color:' + textColor + ';font-family:inherit;' +
    '}';
    css += '#' + WIDGET_ID + '-lead-form input:focus, #' + WIDGET_ID + '-lead-form select:focus{border-color:' + primaryColor + ';background:white;}';
    css += '#' + WIDGET_ID + '-lead-submit{' +
      'margin-top:6px;padding:10px;border:none;border-radius:8px;background:' + primaryColor + ';color:#fff;' +
      'font-size:13px;font-weight:600;cursor:pointer;transition:opacity .15s;' +
    '}';
    css += '#' + WIDGET_ID + '-lead-submit:hover{opacity:0.9;}';
    css += '#' + WIDGET_ID + '-lead-skip{' +
      'margin-top:10px;background:none;border:none;font-size:11px;color:#94a3b8;' +
      'cursor:pointer;text-decoration:underline;' +
    '}';
    css += '#' + WIDGET_ID + '-lead-skip:hover{color:#64748b;}';
    css += '#' + WIDGET_ID + '-lead-error{color:#ef4444;font-size:11px;margin-top:4px;display:none;}';

    injectStyles(css);

    /* ── DEV badge ─────────────────────────────────────────────── */
    if (isDev) {
      var badge = document.createElement('div');
      badge.id = WIDGET_ID + '-dev-badge';
      badge.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#f59e0b;color:#000;font-family:monospace;font-size:11px;font-weight:700;padding:4px 16px;border-radius:0 0 8px 8px;z-index:9999999;box-shadow:0 2px 8px rgba(0,0,0,.15);letter-spacing:.5px;pointer-events:none;';
      badge.textContent = '\uD83E\uDDDA SupportLey DEV MODE';
      document.body.appendChild(badge);
      console.log('%c[SupportLey] DEV MODE', 'color:#f59e0b;font-weight:bold;');
    }

    /* ── Container (holds both launcher + window together) ─────── */
    var container = document.createElement('div');
    container.id = WIDGET_ID + '-container';

    /* ── Launcher ──────────────────────────────────────────────── */
    var launcher = document.createElement('button');
    launcher.id = WIDGET_ID + '-launcher';
    launcher.setAttribute('aria-label', 'Open chat');
    launcher.style.position = 'relative';
    if (pulseAnim) {
      var ring = document.createElement('span');
      ring.id = WIDGET_ID + '-pulse-ring';
      launcher.appendChild(ring);
    }
    launcher.innerHTML += '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';

    /* ── Window ────────────────────────────────────────────────── */
    var win = document.createElement('div');
    win.id = WIDGET_ID + '-window';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-label', 'Chat with ' + botName);

    /* ── Header ────────────────────────────────────────────────── */
    var header = document.createElement('div');
    header.id = WIDGET_ID + '-header';

    var onlineLabel = onlineStatus.charAt(0).toUpperCase() + onlineStatus.slice(1);

    header.innerHTML =
      '<div id="' + WIDGET_ID + '-header-avatar">' + avatarHtml + '</div>' +
      '<div id="' + WIDGET_ID + '-header-info">' +
      '  <div id="' + WIDGET_ID + '-header-name">' + esc(botName) + '</div>' +
      '  <div id="' + WIDGET_ID + '-header-status">' + esc(onlineLabel) + '</div>' +
      '</div>' +
      '<button id="' + WIDGET_ID + '-close" aria-label="Close chat">\u2715</button>';

    /* ── Messages ──────────────────────────────────────────────── */
    var messagesEl = document.createElement('div');
    messagesEl.id = WIDGET_ID + '-messages';

    /* ── Footer ────────────────────────────────────────────────── */
    var footer = document.createElement('div');
    footer.id = WIDGET_ID + '-footer';
    footer.innerHTML =
      '<textarea id="' + WIDGET_ID + '-input" placeholder="Type a message..." rows="1" aria-label="Type your message"></textarea>' +
      '<button id="' + WIDGET_ID + '-send" aria-label="Send"><svg viewBox="0 0 24 24"><path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/></svg></button>';

    /* ── Branding ───────────────────────────────────────────────── */
    var powered = document.createElement('div');
    powered.id = WIDGET_ID + '-powered';
    powered.innerHTML = 'Powered by <a href="' + esc(brandingUrl) + '" target="_blank" rel="noopener noreferrer">SupportLey</a>';

    /* ── Suggested prompts container ───────────────────────────── */
    var promptsEl = document.createElement('div');
    promptsEl.id = WIDGET_ID + '-prompts';
    promptsEl.style.display = 'none';
    if (prompts.length > 0) {
      var html = '';
      for (var pi = 0; pi < prompts.length; pi++) {
        html += '<button data-prompt="' + esc(prompts[pi]) + '">' + esc(prompts[pi]) + '</button>';
      }
      promptsEl.innerHTML = html;
    }

    /* ── Lead capture overlay ──────────────────────────────────── */
    var leadOverlay = document.createElement('div');
    leadOverlay.id = WIDGET_ID + '-lead-overlay';
    if (collectLeads && leadFields.length > 0) {
      var leadHtml = '<div id="' + WIDGET_ID + '-lead-title">Before we start</div>';
      leadHtml += '<div id="' + WIDGET_ID + '-lead-sub">Please share a few details to help us assist you better.</div>';
      leadHtml += '<form id="' + WIDGET_ID + '-lead-form" novalidate>';
      for (var li = 0; li < leadFields.length; li++) {
        var f = leadFields[li];
        var fkey = f.key || f.id || 'field_' + li;
        var flabel = f.label || fkey;
        var freq = f.required === true;
        leadHtml += '<div>';
        leadHtml += '<label for="' + WIDGET_ID + '-field-' + li + '">' + esc(flabel) + (freq ? ' <span style="color:#ef4444;">*</span>' : '') + '</label>';
        if (f.type === 'select' && f.options && f.options.length > 0) {
          leadHtml += '<select id="' + WIDGET_ID + '-field-' + li + '" name="' + esc(fkey) + '"' + (freq ? ' required' : '') + '>';
          leadHtml += '<option value="">Select...</option>';
          for (var oi = 0; oi < f.options.length; oi++) {
            leadHtml += '<option value="' + esc(f.options[oi]) + '">' + esc(f.options[oi]) + '</option>';
          }
          leadHtml += '</select>';
        } else {
          leadHtml += '<input type="' + (f.type === 'email' ? 'email' : f.type === 'phone' ? 'tel' : 'text') + '" id="' + WIDGET_ID + '-field-' + li + '" name="' + esc(fkey) + '"' + (freq ? ' required' : '') + ' placeholder="Enter ' + esc(flabel.toLowerCase()) + '">';
        }
        leadHtml += '</div>';
      }
      leadHtml += '<button type="submit" id="' + WIDGET_ID + '-lead-submit">Start Chat</button>';
      leadHtml += '<div id="' + WIDGET_ID + '-lead-error"></div>';
      leadHtml += '<button type="button" id="' + WIDGET_ID + '-lead-skip">Skip, I\u2019ll just browse</button>';
      leadHtml += '</form>';
      leadOverlay.innerHTML = leadHtml;
    }

    /* ── Assemble window ────────────────────────────────────────── */
    win.appendChild(leadOverlay);
    win.appendChild(header);
    win.appendChild(messagesEl);
    win.appendChild(promptsEl);
    win.appendChild(footer);
    win.appendChild(powered);

    /* Window appended FIRST so column-reverse puts it above launcher */
    container.appendChild(win);
    container.appendChild(launcher);
    document.body.appendChild(container);

    /* ── DOM references ─────────────────────────────────────────── */
    var closeBtn       = document.getElementById(WIDGET_ID + '-close');
    var inputEl        = document.getElementById(WIDGET_ID + '-input');
    var sendBtn        = document.getElementById(WIDGET_ID + '-send');
    var leadForm       = document.getElementById(WIDGET_ID + '-lead-form');
    var leadError      = document.getElementById(WIDGET_ID + '-lead-error');
    var leadSkipBtn    = document.getElementById(WIDGET_ID + '-lead-skip');

    /* ── Toggle ─────────────────────────────────────────────────── */
    function openWidget() {
      state.isOpen = true;
      win.classList.add('open');
      launcher.innerHTML = '';
      if (pulseAnim) {
        var r2 = document.createElement('span');
        r2.id = WIDGET_ID + '-pulse-ring';
        launcher.appendChild(r2);
      }
      launcher.innerHTML += '<svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/></svg>';

      setTimeout(function () { if (inputEl) inputEl.focus(); }, 100);

      /* Lead capture: before chat */
      if (collectLeads && leadTiming === 'before' && !state.leadCaptured && leadOverlay && leadFields.length > 0) {
        leadOverlay.classList.add('open');
        state.awaitingLead = true;
        return;
      }

      if (state.messages.length === 0 && showWelcome && showBefore && !state.awaitingLead) {
        addMessage(welcomeMsg, 'bot');
      }
    }

    function closeWidget() {
      state.isOpen = false;
      win.classList.remove('open');
      launcher.innerHTML = '';
      if (pulseAnim) {
        var r3 = document.createElement('span');
        r3.id = WIDGET_ID + '-pulse-ring';
        launcher.appendChild(r3);
      }
      launcher.innerHTML += '<svg viewBox="0 0 24 24"><path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/></svg>';
    }

    launcher.addEventListener('click', function () {
      state.isOpen ? closeWidget() : openWidget();
    });

    if (closeBtn) closeBtn.addEventListener('click', closeWidget);

    /* ── Lead form handling ─────────────────────────────────────── */
    if (leadForm) {
      leadForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var formData = {};
        var valid = true;
        var firstErr = null;
        var inputs = leadForm.querySelectorAll('input, select');
        for (var ii = 0; ii < inputs.length; ii++) {
          var inp = inputs[ii];
          if (inp.hasAttribute('required') && !inp.value.trim()) {
            valid = false;
            if (!firstErr) firstErr = inp;
            inp.style.borderColor = '#ef4444';
          } else {
            inp.style.borderColor = '';
          }
          if (inp.name) formData[inp.name] = inp.value.trim();
        }
        if (!valid) {
          if (leadError) {
            leadError.textContent = 'Please fill in all required fields.';
            leadError.style.display = 'block';
          }
          if (firstErr) firstErr.focus();
          return;
        }
        if (leadError) leadError.style.display = 'none';

        var submitBtn = document.getElementById(WIDGET_ID + '-lead-submit');
        if (submitBtn) {
          submitBtn.textContent = 'Submitting...';
          submitBtn.disabled = true;
        }

        submitLeadToAPI(formData).then(function () {
          state.leadCaptured = true;
          state.awaitingLead = false;
          if (leadOverlay) leadOverlay.classList.remove('open');
          if (submitBtn) { submitBtn.textContent = 'Start Chat'; submitBtn.disabled = false; }
          if (state.messages.length === 0 && showWelcome && showBefore) {
            addMessage(welcomeMsg, 'bot');
          }
        }).catch(function () {
          if (submitBtn) { submitBtn.textContent = 'Start Chat'; submitBtn.disabled = false; }
          if (leadError) {
            leadError.textContent = 'Something went wrong. Please try again.';
            leadError.style.display = 'block';
          }
        });
      });

      if (leadSkipBtn) {
        leadSkipBtn.addEventListener('click', function () {
          state.leadCaptured = true;
          state.awaitingLead = false;
          if (leadOverlay) leadOverlay.classList.remove('open');
          if (state.messages.length === 0 && showWelcome && showBefore) {
            addMessage(welcomeMsg, 'bot');
          }
        });
      }
    }

    /* ── Suggested prompts click handling ──────────────────────── */
    promptsEl.addEventListener('click', function (e) {
      var btn = e.target.closest('button');
      if (!btn) return;
      var text = btn.getAttribute('data-prompt') || btn.textContent;
      if (inputEl) inputEl.value = text;
      handleSend();
    });

    /* ── Input ──────────────────────────────────────────────────── */
    if (inputEl) {
      inputEl.addEventListener('input', function () {
        inputEl.style.height = 'auto';
        inputEl.style.height = Math.min(inputEl.scrollHeight, 100) + 'px';
        if (sendBtn) sendBtn.classList.toggle('active', inputEl.value.trim().length > 0);
      });

      inputEl.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });
    }

    /* ── Messages ───────────────────────────────────────────────── */
    function showPrompts() {
      if (prompts.length > 0 && promptsEl) {
        promptsEl.style.display = 'flex';
      }
    }

    function hidePrompts() {
      if (promptsEl) promptsEl.style.display = 'none';
    }

    function smallAvatarHtml() {
      if (botAvatar && botAvatar.length > 0) {
        if (botAvatar.indexOf('http') === 0 || botAvatar.indexOf('data:') === 0) {
          return '<img src="' + esc(botAvatar) + '" alt="">';
        }
        return esc(botAvatar);
      }
      return esc(botName.charAt(0).toUpperCase());
    }

    function addMessage(text, sender) {
      var wrapper = document.createElement('div');
      wrapper.className = 'sl-msg ' + sender;

      if (sender === 'bot') {
        wrapper.innerHTML =
          '<div class="sl-avatar-small">' + smallAvatarHtml() + '</div>' +
          '<div class="sl-bubble">' + esc(text) + '</div>';
        if (text === welcomeMsg && showWelcome) {
          showPrompts();
        }
      } else {
        wrapper.innerHTML = '<div class="sl-bubble">' + esc(text) + '</div>';
        hidePrompts();
      }

      messagesEl.appendChild(wrapper);
      scrollBottom(messagesEl);
      state.messages.push({ text: text, sender: sender });

      if (sender === 'user' && collectLeads && leadTiming === 'after_first_message' && !state.leadCaptured && leadOverlay && leadFields.length > 0) {
        setTimeout(function () {
          leadOverlay.classList.add('open');
          state.awaitingLead = true;
        }, 200);
      }

      return wrapper;
    }

    function showTyping() {
      if (document.getElementById(WIDGET_ID + '-typing')) return;
      var wrapper = document.createElement('div');
      wrapper.className = 'sl-msg bot';
      wrapper.id = WIDGET_ID + '-typing';
      wrapper.innerHTML =
        '<div class="sl-avatar-small">' + smallAvatarHtml() + '</div>' +
        '<div class="sl-typing"><span></span><span></span><span></span></div>';
      messagesEl.appendChild(wrapper);
      scrollBottom(messagesEl);
    }

    function removeTyping() {
      var el = document.getElementById(WIDGET_ID + '-typing');
      if (el) el.remove();
    }

    window._slShowTyping = showTyping;
    window._slRemoveTyping = removeTyping;
    window._slAddMessage = addMessage;

    function handleSend() {
      if (!inputEl) return;
      var text = inputEl.value.trim();
      if (!text) return;

      hidePrompts();

      inputEl.value = '';
      inputEl.style.height = 'auto';
      if (sendBtn) sendBtn.classList.remove('active');
      inputEl.focus();

      addMessage(text, 'user');
      showTyping();

      if (state.socket && state.conversationId && state.config && state.config.workspaceId) {
        state.socket.emit('widget:typing:stop', { conversationId: state.conversationId, workspaceId: state.config.workspaceId });
      }

      sendMessageToAPI(text).then(function (reply) {
        if (reply !== null) {
          removeTyping();
          addMessage(reply, 'bot');
        }
      });
    }

    if (inputEl) {
      var typingTimeout = null;
      inputEl.addEventListener('input', function() {
        if (state.socket && state.conversationId && state.config && state.config.workspaceId) {
          state.socket.emit('widget:typing:start', { conversationId: state.conversationId, workspaceId: state.config.workspaceId });
          clearTimeout(typingTimeout);
          typingTimeout = setTimeout(function() {
            state.socket.emit('widget:typing:stop', { conversationId: state.conversationId, workspaceId: state.config.workspaceId });
          }, 2000);
        }
      });
    }

    if (sendBtn) sendBtn.addEventListener('click', handleSend);

    console.log('[SupportLey] Widget mounted \u2713');
  }

  /* ── Eagerly create conversation on page load so socket is ready before first message ── */
  function initSession() {
    if (state.conversationId) {
      setupSocket();
      return;
    }
    fetch(MESSAGE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ init: true, pageUrl: window.location.href })
    })
      .then(function (r) { return r.json(); })
      .then(function (json) {
        var data = json.data || json;
        if (data && data.conversationId) {
          state.conversationId = data.conversationId;
          try { sessionStorage.setItem(STORAGE_KEY, data.conversationId); } catch(e) {}
          setupSocket();
        }
      })
      .catch(function (err) {
        console.error('[SupportLey] Failed to init session:', err.message);
      });
  }

  /* ── Init ─────────────────────────────────────────────────────── */
  function init() {
    loadConfig().then(function (data) {
      if (data) {
        try {
          var savedId = sessionStorage.getItem(STORAGE_KEY);
          if (savedId) {
            state.conversationId = savedId;
          }
        } catch(e) {}
        buildWidget(data);
        initSession();
      } else {
        showError('Cannot load widget. Is the backend running on ' + API_BASE + '?');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
