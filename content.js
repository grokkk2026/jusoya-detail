// Jusoya 상세 수집기 - 페이지 이동 버전
(function() {
  if (document.getElementById('detail-scraper-panel')) return;

  const STORAGE_KEY = 'detail_scraper_data';
  const CONFIG_KEY = 'detail_scraper_config';
  const SITES_KEY = 'detail_scraper_sites';

  function getData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  }

  function setData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  function getConfig() {
    return JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
  }

  function setConfig(config) {
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
  }

  function getSites() {
    return JSON.parse(localStorage.getItem(SITES_KEY) || '[]');
  }

  function setSites(sites) {
    localStorage.setItem(SITES_KEY, JSON.stringify(sites));
  }

  // 현재 페이지가 상세 페이지인지 확인
  function isDetailPage() {
    return location.search.includes('wr_id=');
  }

  // 현재 상세 페이지에서 데이터 추출
  function scrapeDetailPage() {
    // h1에서 사이트 이름 추출
    const h1 = document.querySelector('h1');
    const name = h1 ? h1.innerText.trim() : '';

    // list-group-item에서 외부 링크 추출
    const links = [];
    document.querySelectorAll('a.list-group-item').forEach(a => {
      const text = a.innerText.replace(/[\d,]+$/, '').trim();
      // fa-link 아이콘 뒤의 URL 텍스트 추출
      const urlMatch = text.match(/(https?:\/\/[^\s]+)/);
      if (urlMatch) {
        links.push(urlMatch[1]);
      } else {
        // 텍스트에서 URL 패턴 찾기
        const allText = a.textContent;
        const urlPattern = /(https?:\/\/[^\s<]+)/g;
        const matches = allText.match(urlPattern);
        if (matches) {
          matches.forEach(url => {
            if (!url.includes('jusoya.com')) {
              links.push(url);
            }
          });
        }
      }
    });

    return { name, links };
  }

  // 컨트롤 패널 생성
  const panel = document.createElement('div');
  panel.id = 'detail-scraper-panel';
  panel.innerHTML = `
    <div style="position:fixed;top:10px;right:10px;z-index:99999;background:#333;color:#fff;padding:15px;border-radius:8px;font-size:14px;min-width:350px;max-height:90vh;overflow-y:auto;box-shadow:0 4px 12px rgba(0,0,0,0.3);">
      <div style="font-weight:bold;margin-bottom:10px;font-size:16px;">📋 Jusoya 상세 수집기</div>
      
      <div style="margin-bottom:10px;">
        <label style="display:block;margin-bottom:5px;">sites.json 가져오기:</label>
        <input type="file" id="file-input" accept=".json" style="width:100%;padding:5px;box-sizing:border-box;">
      </div>
      
      <div style="margin-bottom:10px;">
        대기 중인 사이트: <span id="pending-count">${getSites().length}</span>개
      </div>
      
      <div style="margin-bottom:10px;">
        <button id="btn-start" style="padding:8px 16px;cursor:pointer;background:#4CAF50;color:#fff;border:none;border-radius:4px;">수집 시작</button>
        <button id="btn-stop" style="padding:8px 16px;cursor:pointer;background:#f44336;color:#fff;border:none;border-radius:4px;display:none;">중지</button>
      </div>
      
      <div id="scrape-status" style="margin-bottom:10px;color:#aaa;"></div>
      
      <div style="margin-bottom:10px;">
        수집된 항목: <span id="result-count">${getData().length}</span>개
      </div>
      
      <div>
        <button id="btn-download-csv" style="padding:5px 10px;cursor:pointer;margin-right:5px;">CSV 다운로드</button>
        <button id="btn-download-json" style="padding:5px 10px;cursor:pointer;margin-right:5px;">JSON 다운로드</button>
        <button id="btn-clear" style="padding:5px 10px;cursor:pointer;background:#ff9800;color:#fff;border:none;">데이터 삭제</button>
      </div>
    </div>
  `;
  document.body.appendChild(panel);

  const status = document.getElementById('scrape-status');
  const resultCount = document.getElementById('result-count');
  const pendingCount = document.getElementById('pending-count');
  const btnStart = document.getElementById('btn-start');
  const btnStop = document.getElementById('btn-stop');

  // 파일 가져오기
  document.getElementById('file-input').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const sites = JSON.parse(event.target.result);
        setSites(sites);
        pendingCount.textContent = sites.length;
        status.textContent = `${sites.length}개 사이트 로드 완료`;
      } catch (err) {
        status.textContent = 'JSON 파싱 오류: ' + err.message;
      }
    };
    reader.readAsText(file);
  };

  // 자동 수집 중인지 확인
  const config = getConfig();
  if (config.running && isDetailPage()) {
    const sites = getSites();
    const currentIndex = config.currentIndex || 0;
    
    // 현재 페이지 수집
    const pageData = scrapeDetailPage();
    const allData = getData();
    
    if (pageData.name) {
      allData.push({
        name: pageData.name,
        links: pageData.links,
        sourceUrl: location.href
      });
      setData(allData);
    }
    
    status.textContent = `${currentIndex + 1}/${sites.length} 수집 완료: ${pageData.name}`;
    resultCount.textContent = allData.length;

    // 다음 사이트로 이동
    const nextIndex = currentIndex + 1;
    if (nextIndex < sites.length) {
      setConfig({ running: true, currentIndex: nextIndex });
      status.textContent += `, 3초 후 다음 사이트로 이동...`;
      btnStart.style.display = 'none';
      btnStop.style.display = 'inline-block';
      
      setTimeout(() => {
        location.href = sites[nextIndex].url;
      }, 3000);
    } else {
      // 수집 완료
      status.textContent = '✅ 모든 수집 완료!';
      setConfig({ running: false });
    }
  }

  // 수집 시작
  btnStart.onclick = () => {
    const sites = getSites();
    if (sites.length === 0) {
      status.textContent = '먼저 sites.json 파일을 가져오세요';
      return;
    }
    
    setData([]);
    setConfig({ running: true, currentIndex: 0 });
    location.href = sites[0].url;
  };

  // 수집 중지
  btnStop.onclick = () => {
    setConfig({ running: false });
    status.textContent = '중지됨';
    btnStart.style.display = 'inline-block';
    btnStop.style.display = 'none';
  };

  // CSV 다운로드
  document.getElementById('btn-download-csv').onclick = () => {
    const data = getData();
    let csv = '\uFEFF사이트명,외부링크,원본URL\n';
    data.forEach(item => {
      const linksStr = item.links.join(' | ');
      csv += `"${item.name}","${linksStr}","${item.sourceUrl}"\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sites_detail.csv';
    a.click();
  };

  // JSON 다운로드
  document.getElementById('btn-download-json').onclick = () => {
    const data = getData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'sites_detail.json';
    a.click();
  };

  // 데이터 삭제
  document.getElementById('btn-clear').onclick = () => {
    if (confirm('수집된 모든 데이터를 삭제하시겠습니까?')) {
      setData([]);
      setSites([]);
      setConfig({ running: false });
      resultCount.textContent = '0';
      pendingCount.textContent = '0';
      status.textContent = '데이터가 삭제되었습니다';
    }
  };

})();
