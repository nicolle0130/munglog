/** 멍로그 Google Form 생성 스크립트
 * 실행하면 Google Form을 만들고 응답 시트를 생성합니다.
 * 실행 전 Google Sheets의 '원본일지' 탭과 연결하려면 폼 설정의 응답 대상에서
 * 기존 스프레드시트를 선택하세요. 실제 실행에는 Google 권한 승인이 필요합니다.
 */
function createMunglogForm() {
  const form = FormApp.create('두부 산책·돌봄 일지');
  form.setDescription('가상 테스트용 양식입니다. 하루 기록을 한 번 제출하세요. 산책을 쉬었으면 횟수·시간·거리에 0을 입력하세요.');
  form.setConfirmationMessage('일지가 저장되었습니다.');
  form.addDateItem().setTitle('날짜').setRequired(true);
  form.addTextItem().setTitle('산책 횟수').setHelpText('0 이상의 정수').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).build());
  form.addTextItem().setTitle('총 산책 시간(분)').setHelpText('0 이상의 정수').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).build());
  form.addTextItem().setTitle('총 산책 거리(km)').setHelpText('0 이상, 소수 가능').setRequired(true)
    .setValidation(FormApp.createTextValidation().requireNumberGreaterThanOrEqualTo(0).build());
  form.addListItem().setTitle('식사 상태').setChoiceValues(['완식', '남김', '미기록']).setRequired(true);
  form.addListItem().setTitle('배변 상태').setChoiceValues(['정상', '무름', '미기록']).setRequired(true);
  form.addTextItem().setTitle('돌봄 활동').setHelpText('예: 놀이, 빗질').setRequired(true);
  form.addParagraphTextItem().setTitle('특이사항').setHelpText('특이사항이 없으면 없음이라고 입력하세요.');
  Logger.log('편집 URL: ' + form.getEditUrl());
  Logger.log('응답 URL: ' + form.getPublishedUrl());
  return {editUrl: form.getEditUrl(), responseUrl: form.getPublishedUrl()};
}
