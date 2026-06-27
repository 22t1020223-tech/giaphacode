// Chạy code khi trang đã tải xong
document.addEventListener('DOMContentLoaded', () => {
    
    // Lấy các phần tử HTML cần dùng
    const form = document.getElementById('add-member-form');
    const clearButton = document.getElementById('clear-family');
    const treeContainer = document.getElementById('tree-container');

    // --- HÀM CHÍNH: Vẽ lại cây gia phả ---
    function renderTree() {
        // 1. Lấy dữ liệu từ localStorage
        const members = JSON.parse(localStorage.getItem('familyMembers')) || [];

        // 2. Phân loại cha mẹ và con cái
        const parents = members.filter(m => m.role === 'parent');
        const children = members.filter(m => m.role === 'child');

        // 3. Xóa cây cũ
        treeContainer.innerHTML = '';

        // Nếu không có thành viên nào, hiển thị thông báo
        if (members.length === 0) {
            treeContainer.innerHTML = '<p style="text-align:center;">Chưa có thành viên nào. Hãy thêm ở trên.</p>';
            return;
        }

        // 4. Bắt đầu tạo chuỗi HTML cho cây mới
        let html = '<div class="tree"><ul><li>';

        // 5. Thêm cặp cha mẹ
        if (parents.length > 0) {
            html += '<div class="couple">';
            parents.forEach(parent => {
                html += `
                    <div class="member parent">
                        <img src="${parent.image}" alt="${parent.name}" onerror="this.src='https://via.placeholder.com/80?text=Ảnh'">
                        <span>${parent.name}</span>
                    </div>
                `;
            });
            html += '</div>';
        }

        // 6. Thêm danh sách các con
        if (children.length > 0) {
            html += '<ul>'; // Bắt đầu danh sách con
            children.forEach(child => {
                html += `
                    <li>
                        <div class="member child">
                            <img src="${child.image}" alt="${child.name}" onerror="this.src='https.via.placeholder.com/80?text=Ảnh'">
                            <span>${child.name}</span>
                        </div>
                    </li>
                `;
            });
            html += '</ul>'; // Kết thúc danh sách con
        }

        // 7. Đóng thẻ
        html += '</li></ul></div>';

        // 8. Chèn HTML vào trang
        treeContainer.innerHTML = html;
    }

    // --- Xử lý sự kiện khi bấm nút "Thêm vào cây" ---
    form.addEventListener('submit', (e) => {
        e.preventDefault(); // Ngăn trang tải lại

        // Lấy thông tin từ form
        const name = document.getElementById('name').value;
        const image = document.getElementById('image-url').value;
        const role = document.getElementById('role').value;

        // Tạo đối tượng thành viên mới
        const newMember = { name, image, role };

        // Lấy danh sách thành viên cũ, thêm thành viên mới
        const members = JSON.parse(localStorage.getItem('familyMembers')) || [];
        members.push(newMember);

        // Lưu danh sách mới vào localStorage
        localStorage.setItem('familyMembers', JSON.stringify(members));

        // Vẽ lại cây gia phả
        renderTree();

        // Xóa nội dung form
        form.reset();
    });

    // --- Xử lý sự kiện khi bấm nút "Xóa hết gia phả" ---
    clearButton.addEventListener('click', () => {
        if (confirm('Bạn có chắc chắn muốn xóa toàn bộ cây gia phả không?')) {
            // Xóa dữ liệu trong localStorage
            localStorage.removeItem('familyMembers');
            // Vẽ lại cây (lúc này sẽ rỗng)
            renderTree();
        }
    });

    // --- Lần đầu tải trang ---
    // Vẽ cây gia phả ngay khi tải trang xong
    renderTree();
});