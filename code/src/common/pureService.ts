declare var $;

export function queryString(name) {
    let url = window.location.href;

    name = name.replace(/[\[\]]/g, '\\$&');
    let regex = new RegExp('[?&]' + name + '(=([^&#]*)|&|#|$)'),
        results = regex.exec(url);

    if (!results) return null;
    if (!results[2]) return '';
    return decodeURIComponent(results[2].replace(/\+/g, ' '));
}

export function anchor(select) {
    let aTag = $(select);
    const HEADER_HIGHT = 75;
    $('html,body').animate({
        scrollTop: aTag.offset().top - HEADER_HIGHT
    },'slow');
}