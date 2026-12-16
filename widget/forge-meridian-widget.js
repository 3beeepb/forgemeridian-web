/*
 * Forge Meridian AI widget entry: configuration only.
 *
 * The mechanics live in site-widget-core.js (shared across sites); this file
 * supplies Forge Meridian's brand, route prefix, palette, UI strings and page
 * allow-list, then loads the core after the page has finished loading. The
 * greeting, quick starts and language direction come from the gateway's
 * forge-meridian profile at runtime, never from this file.
 *
 * Embed, PUBLIC site (widget files hosted at /widget/ on forge-meridian.com,
 * API on the same-site origin https://intake.forge-meridian.com):
 *   <script src="/widget/forge-meridian-widget.js?v=forge-meridian-public-v1"
 *           defer data-page="home"
 *           data-api-origin="https://intake.forge-meridian.com"></script>
 *
 * Embed, SAME-ORIGIN proxy or gateway test page (no data-api-origin needed):
 *   <script src="/widget/forge-meridian-widget.js?v=forge-meridian-public-v1"
 *           defer data-page="home"></script>
 */
(function () {
  "use strict";

  if (window.ForgeMeridianWidgetLoaded) {
    return;
  }
  window.ForgeMeridianWidgetLoaded = true;

  // The only public API origin allowed for cross-origin same-site embeds.
  // Same-site with https://forge-meridian.com so the HttpOnly SameSite=Strict
  // session cookie is sent without relaxing cookie isolation.
  var PUBLIC_API_ORIGINS = ["https://intake.forge-meridian.com"];

  var RELEASE_VERSION = "forge-meridian-public-v1";

  var currentScript = document.currentScript;
  var scriptUrl = currentScript && currentScript.src ? String(currentScript.src) : "";
  var options = {
    scriptUrl: scriptUrl,
    page: currentScript ? currentScript.getAttribute("data-page") : null,
    basePath: currentScript ? currentScript.getAttribute("data-api-base-path") : null,
  };

  var requestedApiOrigin = currentScript ? currentScript.getAttribute("data-api-origin") : null;
  var apiOrigin = null;
  if (requestedApiOrigin !== null && requestedApiOrigin !== undefined) {
    if (PUBLIC_API_ORIGINS.indexOf(requestedApiOrigin) === -1 || options.basePath !== null) {
      return;
    }
    apiOrigin = requestedApiOrigin;
  }

  var markUrl = null;
  var launcherMarkUrl = null;
  var headerMarkUrl = null;
  try {
    markUrl = new URL("forge-meridian-symbol-on-light.svg", scriptUrl || window.location.href).toString();
    launcherMarkUrl = new URL("forge-meridian-symbol-white.svg", scriptUrl || window.location.href).toString();
    headerMarkUrl = new URL("forge-meridian-horizontal-on-dark.svg", scriptUrl || window.location.href).toString();
  } catch (_markError) {
    markUrl = null;
    launcherMarkUrl = null;
    headerMarkUrl = null;
  }

  var CONFIG = {
    id: "forge-meridian",
    routePrefix: "/v1/forge-meridian",
    apiOrigin: apiOrigin,
    locales: ["en", "ru", "uz", "ar", "zh"],
    defaultLocale: "en",
    rtlLocales: ["ar"],
    pages: {
      aliases: {
        home: "home",
        solutions: "home",
        industries: "home",
        "power-generation": "home",
        renewables: "home",
        industrial: "home",
        technology: "home",
        approach: "home",
        security: "home",
        experience: "home",
        company: "home",
        contacts: "home",
      },
      defaultPage: "home",
    },
    features: { hint: "hover", voice: true, quickStarts: true, onlineDot: true, reset: true },
    officialEmail: "hello@forge-meridian.com",
    brand: {
      markUrl: markUrl,
      launcherMarkUrl: launcherMarkUrl,
      headerMarkUrl: headerMarkUrl,
      launcherSurface: "accent",
      initial: "FM",
    },
    privacyUrl: "https://forge-meridian.com/privacy",
    theme: {
      font: "Inter",
      tokens: {
        accent: "#00352F",
        accentStrong: "#002924",
        accentRgb: "0,53,47",
        soft: "#E6F0EE",
        signal: "#FFB634",
        surface: "#F7F9F8",
        ink: "#0F1A2A",
        mute: "#4A5565",
        line: "rgba(0,53,47,0.14)",
        onAccent: "#FFFFFF",
      },
    },
    reviewStatus: {
      en: "draft_unreviewed_by_native_speaker",
      ru: "draft_unreviewed_by_native_speaker",
      uz: "draft_unreviewed_by_native_speaker",
      ar: "draft_unreviewed_by_native_speaker",
      zh: "draft_unreviewed_by_native_speaker",
    },
    strings: {
      en: {
        launcherAria: "Open chat with the Forge Meridian AI consultant",
        hint: "AI consultant",
        panelAria: "Chat with the Forge Meridian AI consultant",
        name: "Forge Meridian AI consultant",
        status: "Online",
        close: "Minimize chat",
        placeholder: "Describe your plant or engineering task",
        inputAria: "Message to the consultant",
        sendAria: "Send message",
        typing: "The consultant is typing",
        serviceDown: "The service is temporarily unavailable. Please try again later.",
        sendFail: "Could not send. Please try again.",
        sessionRetry: "The session was refreshed. Please send your message again.",
        emptyReply: "No reply was received. Please try again.",
        voiceStart: "Record a voice message",
        voiceStop: "Finish recording and send",
        voiceSendReady: "Send the recording",
        voiceCancelRecording: "Cancel recording",
        voiceDiscard: "Discard the recording",
        voiceCancelUpload: "Cancel sending",
        voicePermission: "Allow microphone access.",
        voiceDenied: "Microphone access is blocked. Allow it in your browser settings, or type instead.",
        voiceNoDevice: "No microphone was found. Please type instead.",
        voiceRecording: "Recording.",
        voiceReady: "The recording is ready.",
        voiceMaxReached: "60-second limit reached, recording stopped.",
        voiceTooShort: "That recording was too short. Please record a little longer.",
        voiceOversize: "That recording is too large. Please record something shorter.",
        voiceEmpty: "The recording came out empty. Please try again.",
        voiceCancelled: "Recording cancelled. Nothing was sent.",
        voiceUploading: "Sending the recording…",
        voiceTranscribing: "Transcribing…",
        voiceRejected: "The recording could not be understood. Please record it again.",
        voiceFormat: "This recording format is not supported. Please type instead.",
        voiceBusy: "Voice input is busy right now. Please try again in a minute.",
        voiceUnavailable: "Voice input is unavailable right now.",
        voiceDisabledByServer: "Voice input is turned off. Please type instead.",
        voiceRetry: "Send the recording again",
        voiceFailed: "The voice message could not be processed.",
        resetLabel: "Reset chat",
        resetConfirm: "Start a new conversation?",
        resetYes: "Yes",
        resetCancel: "Cancel",
        resetFail: "Could not start a new conversation. Your current chat is kept.",
        privacyLabel: "Privacy policy",
      },
      ru: {
        launcherAria: "Открыть чат с ИИ-консультантом Forge Meridian AI",
        hint: "ИИ-консультант",
        panelAria: "Чат с ИИ-консультантом Forge Meridian AI",
        name: "Консультант Forge Meridian AI",
        status: "В сети",
        close: "Свернуть чат",
        placeholder: "Опишите объект и задачу",
        inputAria: "Сообщение для ИИ-консультанта",
        sendAria: "Отправить сообщение",
        typing: "Консультант печатает",
        serviceDown: "Сервис временно недоступен. Попробуйте позже.",
        sendFail: "Не получилось отправить. Попробуйте ещё раз.",
        sessionRetry: "Сессия обновлена. Отправьте сообщение ещё раз.",
        emptyReply: "Ответ не получен. Попробуйте ещё раз.",
        voiceStart: "Записать голосовое сообщение",
        voiceStop: "Завершить запись и отправить",
        voiceSendReady: "Отправить запись",
        voiceCancelRecording: "Отменить запись",
        voiceDiscard: "Удалить запись",
        voiceCancelUpload: "Отменить отправку",
        voicePermission: "Разрешите доступ к микрофону.",
        voiceDenied: "Доступ к микрофону запрещён. Разрешите его в настройках браузера или напишите текстом.",
        voiceNoDevice: "Микрофон не найден. Напишите текстом.",
        voiceRecording: "Идёт запись.",
        voiceReady: "Запись готова.",
        voiceMaxReached: "Достигнут предел 60 секунд, запись остановлена.",
        voiceTooShort: "Запись слишком короткая. Запишите чуть дольше.",
        voiceOversize: "Запись слишком большая. Запишите покороче.",
        voiceEmpty: "Запись не получилась. Попробуйте ещё раз.",
        voiceCancelled: "Запись отменена. Ничего не отправлено.",
        voiceUploading: "Отправляем запись…",
        voiceTranscribing: "Распознаём речь…",
        voiceRejected: "Не удалось распознать запись. Попробуйте записать ещё раз.",
        voiceFormat: "Этот формат записи не поддерживается. Напишите текстом.",
        voiceBusy: "Голосовой ввод сейчас занят. Попробуйте через минуту.",
        voiceUnavailable: "Голосовой ввод сейчас недоступен.",
        voiceDisabledByServer: "Голосовой ввод отключён. Напишите текстом.",
        voiceRetry: "Отправить запись ещё раз",
        voiceFailed: "Не удалось обработать голосовое сообщение.",
        resetLabel: "Обнулить чат",
        resetConfirm: "Начать новый разговор?",
        resetYes: "Да",
        resetCancel: "Отмена",
        resetFail: "Не удалось начать новый разговор. Текущий чат сохранён.",
        privacyLabel: "Политика конфиденциальности",
      },
      uz: {
        launcherAria: "Forge Meridian AI konsultanti bilan chatni ochish",
        hint: "AI-konsultant",
        panelAria: "Forge Meridian AI konsultanti bilan chat",
        name: "Forge Meridian AI konsultanti",
        status: "Onlayn",
        close: "Chatni yig'ish",
        placeholder: "Obyekt va vazifangizni tasvirlab bering",
        inputAria: "Konsultantga xabar",
        sendAria: "Xabarni yuborish",
        typing: "Konsultant yozmoqda",
        serviceDown: "Xizmat vaqtincha mavjud emas. Keyinroq urinib ko'ring.",
        sendFail: "Yuborib bo'lmadi. Qayta urinib ko'ring.",
        sessionRetry: "Sessiya yangilandi. Xabarni qayta yuboring.",
        emptyReply: "Javob olinmadi. Qayta urinib ko'ring.",
        voiceStart: "Ovozli xabar yozib olish",
        voiceStop: "Yozuvni tugatib yuborish",
        voiceSendReady: "Yozuvni yuborish",
        voiceCancelRecording: "Yozuvni bekor qilish",
        voiceDiscard: "Yozuvni o'chirish",
        voiceCancelUpload: "Yuborishni bekor qilish",
        voicePermission: "Mikrofonga ruxsat bering.",
        voiceDenied: "Mikrofonga kirish taqiqlangan. Brauzer sozlamalarida ruxsat bering yoki matn yozing.",
        voiceNoDevice: "Mikrofon topilmadi. Matn bilan yozing.",
        voiceRecording: "Yozib olinmoqda.",
        voiceReady: "Yozuv tayyor.",
        voiceMaxReached: "60 soniya chegarasiga yetildi, yozuv to'xtatildi.",
        voiceTooShort: "Yozuv juda qisqa. Sal uzoqroq yozib oling.",
        voiceOversize: "Yozuv juda katta. Qisqaroq yozib oling.",
        voiceEmpty: "Yozuv chiqmadi. Qayta urinib ko'ring.",
        voiceCancelled: "Yozuv bekor qilindi. Hech narsa yuborilmadi.",
        voiceUploading: "Yozuv yuborilmoqda…",
        voiceTranscribing: "Nutq aniqlanmoqda…",
        voiceRejected: "Yozuvni aniqlab bo'lmadi. Qayta yozib ko'ring.",
        voiceFormat: "Bu yozuv formati qo'llab-quvvatlanmaydi. Matn bilan yozing.",
        voiceBusy: "Ovozli kiritish hozir band. Bir daqiqadan so'ng urinib ko'ring.",
        voiceUnavailable: "Ovozli kiritish hozir mavjud emas.",
        voiceDisabledByServer: "Ovozli kiritish o'chirilgan. Matn bilan yozing.",
        voiceRetry: "Yozuvni qayta yuborish",
        voiceFailed: "Ovozli xabarni qayta ishlab bo'lmadi.",
        resetLabel: "Chatni tozalash",
        resetConfirm: "Yangi suhbat boshlansinmi?",
        resetYes: "Ha",
        resetCancel: "Bekor qilish",
        resetFail: "Yangi suhbatni boshlab bo'lmadi. Joriy chat saqlandi.",
        privacyLabel: "Maxfiylik siyosati",
      },
      ar: {
        launcherAria: "فتح المحادثة مع مستشار Forge Meridian AI",
        hint: "مستشار ذكاء اصطناعي",
        panelAria: "محادثة مع مستشار Forge Meridian AI",
        name: "مستشار Forge Meridian AI",
        status: "متصل",
        close: "تصغير المحادثة",
        placeholder: "صف المحطة أو المهمة الهندسية",
        inputAria: "رسالة إلى المستشار",
        sendAria: "إرسال الرسالة",
        typing: "المستشار يكتب",
        serviceDown: "الخدمة غير متاحة مؤقتاً. يرجى المحاولة لاحقاً.",
        sendFail: "تعذّر الإرسال. يرجى المحاولة مرة أخرى.",
        sessionRetry: "تم تحديث الجلسة. أعد إرسال رسالتك.",
        emptyReply: "لم يصل رد. يرجى المحاولة مرة أخرى.",
        voiceStart: "تسجيل رسالة صوتية",
        voiceStop: "إنهاء التسجيل وإرساله",
        voiceSendReady: "إرسال التسجيل",
        voiceCancelRecording: "إلغاء التسجيل",
        voiceDiscard: "حذف التسجيل",
        voiceCancelUpload: "إلغاء الإرسال",
        voicePermission: "اسمح بالوصول إلى الميكروفون.",
        voiceDenied: "تم حظر الوصول إلى الميكروفون. اسمح به من إعدادات المتصفح أو اكتب نصاً.",
        voiceNoDevice: "لم يتم العثور على ميكروفون. يرجى الكتابة نصاً.",
        voiceRecording: "جارٍ التسجيل.",
        voiceReady: "التسجيل جاهز.",
        voiceMaxReached: "تم بلوغ حد 60 ثانية وتوقف التسجيل.",
        voiceTooShort: "التسجيل قصير جداً. يرجى التسجيل لمدة أطول قليلاً.",
        voiceOversize: "التسجيل كبير جداً. يرجى تسجيل مقطع أقصر.",
        voiceEmpty: "جاء التسجيل فارغاً. يرجى المحاولة مرة أخرى.",
        voiceCancelled: "تم إلغاء التسجيل. لم يُرسل شيء.",
        voiceUploading: "جارٍ إرسال التسجيل…",
        voiceTranscribing: "جارٍ تحويل الصوت إلى نص…",
        voiceRejected: "تعذّر فهم التسجيل. يرجى تسجيله مرة أخرى.",
        voiceFormat: "صيغة التسجيل غير مدعومة. يرجى الكتابة نصاً.",
        voiceBusy: "الإدخال الصوتي مشغول الآن. يرجى المحاولة بعد دقيقة.",
        voiceUnavailable: "الإدخال الصوتي غير متاح حالياً.",
        voiceDisabledByServer: "الإدخال الصوتي معطّل. يرجى الكتابة نصاً.",
        voiceRetry: "إعادة إرسال التسجيل",
        voiceFailed: "تعذّرت معالجة الرسالة الصوتية.",
        resetLabel: "إعادة ضبط المحادثة",
        resetConfirm: "بدء محادثة جديدة؟",
        resetYes: "نعم",
        resetCancel: "إلغاء",
        resetFail: "تعذّر بدء محادثة جديدة. تم الاحتفاظ بمحادثتك الحالية.",
        privacyLabel: "سياسة الخصوصية",
      },
      zh: {
        launcherAria: "打开与 Forge Meridian AI 顾问的对话",
        hint: "AI 顾问",
        panelAria: "与 Forge Meridian AI 顾问对话",
        name: "Forge Meridian AI 顾问",
        status: "在线",
        close: "收起对话",
        placeholder: "请描述您的电厂或工程需求",
        inputAria: "给顾问的消息",
        sendAria: "发送消息",
        typing: "顾问正在输入",
        serviceDown: "服务暂时不可用，请稍后再试。",
        sendFail: "未能发送，请重试。",
        sessionRetry: "会话已刷新，请重新发送您的消息。",
        emptyReply: "未收到回复，请重试。",
        voiceStart: "录制语音消息",
        voiceStop: "结束录音并发送",
        voiceSendReady: "发送录音",
        voiceCancelRecording: "取消录音",
        voiceDiscard: "删除录音",
        voiceCancelUpload: "取消发送",
        voicePermission: "请允许访问麦克风。",
        voiceDenied: "麦克风权限被阻止。请在浏览器设置中允许，或改为文字输入。",
        voiceNoDevice: "未检测到麦克风，请改为文字输入。",
        voiceRecording: "正在录音。",
        voiceReady: "录音已就绪。",
        voiceMaxReached: "已达 60 秒上限，录音已停止。",
        voiceTooShort: "录音太短，请稍微多录一会儿。",
        voiceOversize: "录音过大，请录短一些。",
        voiceEmpty: "录音为空，请重试。",
        voiceCancelled: "已取消录音，未发送任何内容。",
        voiceUploading: "正在发送录音…",
        voiceTranscribing: "正在识别语音…",
        voiceRejected: "未能识别这段录音，请重新录制。",
        voiceFormat: "不支持此录音格式，请改为文字输入。",
        voiceBusy: "语音输入正忙，请一分钟后再试。",
        voiceUnavailable: "语音输入当前不可用。",
        voiceDisabledByServer: "语音输入已关闭，请改为文字输入。",
        voiceRetry: "重新发送录音",
        voiceFailed: "无法处理该语音消息。",
        resetLabel: "重置对话",
        resetConfirm: "开始新的对话？",
        resetYes: "是",
        resetCancel: "取消",
        resetFail: "无法开始新对话，已保留当前聊天记录。",
        privacyLabel: "隐私政策",
      },
    },
  };

  function start() {
    if (window.SiteWidgetCore && typeof window.SiteWidgetCore.mount === "function") {
      window.SiteWidgetCore.mount(CONFIG, options);
      return;
    }
    var script = document.createElement("script");
    try {
      var coreUrl = new URL("site-widget-core.js", scriptUrl || window.location.href);
      coreUrl.searchParams.set("v", RELEASE_VERSION);
      script.src = coreUrl.toString();
    } catch (_coreError) {
      return;
    }
    script.async = true;
    script.onload = function () {
      if (window.SiteWidgetCore && typeof window.SiteWidgetCore.mount === "function") {
        window.SiteWidgetCore.mount(CONFIG, options);
      }
    };
    (document.head || document.documentElement).appendChild(script);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
