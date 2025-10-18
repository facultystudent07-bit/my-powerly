import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  ArrowRightLeft, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  FileText,
  ChevronRight,
  FileCheck,
  FileType,
  FileDigit,
  FileSearch,
  FileBarChart2,
  FileSpreadsheet
} from 'lucide-react';

interface FormRequest {
  id: string;
  vendorName: string;
  email: string;
  formType: string;
  status: string;
  attachedDocuments: string;
  updateDate: string;
}

interface TransferTo1099ModalProps {
  open: boolean;
  onClose: () => void;
  selectedForms: FormRequest[];
  transferType: 'all' | 'selected';
}

const FORM_1099_TYPES = [
  { 
    id: '1099-NEC', 
    name: '1099-NEC', 
    description: 'Nonemployee Compensation', 
    icon: <FileType className="h-5 w-5" />,
    color: 'bg-blue-50 text-blue-600 border-blue-200'
  },
  { 
    id: '1099-MISC', 
    name: '1099-MISC', 
    description: 'Miscellaneous Information', 
    icon: <FileText className="h-5 w-5" />,
    color: 'bg-purple-50 text-purple-600 border-purple-200'
  },
  { 
    id: '1099-INT', 
    name: '1099-INT', 
    description: 'Interest Income', 
    icon: <FileDigit className="h-5 w-5" />,
    color: 'bg-green-50 text-green-600 border-green-200'
  },
  { 
    id: '1099-DIV', 
    name: '1099-DIV', 
    description: 'Dividends and Distributions', 
    icon: <FileBarChart2 className="h-5 w-5" />,
    color: 'bg-amber-50 text-amber-600 border-amber-200'
  },
  { 
    id: '1099-K', 
    name: '1099-K', 
    description: 'Payment Card and Third Party', 
    icon: <FileCheck className="h-5 w-5" />,
    color: 'bg-rose-50 text-rose-600 border-rose-200'
  },
  { 
    id: '1099-R', 
    name: '1099-R', 
    description: 'Distributions From Pensions', 
    icon: <FileSearch className="h-5 w-5" />,
    color: 'bg-indigo-50 text-indigo-600 border-indigo-200'
  },
];

export function TransferTo1099Modal({ open, onClose, selectedForms, transferType }: TransferTo1099ModalProps) {
  const [selectedFormType, setSelectedFormType] = useState<string>('');
  const [transferring, setTransferring] = useState(false);
  const [requirePayment, setRequirePayment] = useState<boolean>(true);
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    paymentMethod: 'credit_card'
  });
  const [response, setResponse] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handlePaymentDetailsChange = (field: string, value: string) => {
    setPaymentDetails(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validatePaymentDetails = () => {
    if (!requirePayment) return true;
    
    const { cardNumber, cardName, expiryDate, cvv } = paymentDetails;
    if (!cardNumber || !cardName || !expiryDate || !cvv) {
      setResponse({
        success: false,
        message: 'Please fill in all payment details'
      });
      return false;
    }
    
    // Basic validation for card number (16 digits)
    if (!/^\d{16}$/.test(cardNumber.replace(/\s/g, ''))) {
      setResponse({
        success: false,
        message: 'Please enter a valid 16-digit card number'
      });
      return false;
    }
    
    // Basic validation for CVV (3-4 digits)
    if (!/^\d{3,4}$/.test(cvv)) {
      setResponse({
        success: false,
        message: 'Please enter a valid CVV (3-4 digits)'
      });
      return false;
    }
    
    // Basic validation for expiry date (MM/YY)
    if (!/^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(expiryDate)) {
      setResponse({
        success: false,
        message: 'Please enter a valid expiry date (MM/YY)'
      });
      return false;
    }
    
    return true;
  };

  const handleTransfer = async () => {
    if (!selectedFormType) {
      setResponse({
        success: false,
        message: 'Please select a 1099 form type'
      });
      return;
    }
    
    if (!validatePaymentDetails()) {
      return;
    }

    setTransferring(true);
    setResponse(null);

    try {
      // Prepare data for API call
      const transferData = {
        formType: selectedFormType,
        formIds: selectedForms.map(form => form.id),
        paymentRequired: requirePayment,
        ...(requirePayment && { paymentDetails })
      };

      // Simulate API call
      console.log('Transfer data:', transferData);
      await new Promise(resolve => setTimeout(resolve, 2000));

      const count = selectedForms.length;
      
      setResponse({
        success: true,
        message: `Successfully transferred ${count} W-9 form${count > 1 ? 's' : ''} to ${selectedFormType}${requirePayment ? ' with payment required' : ''}`
      });

      // Don't auto-close - let user close manually
    } catch (error) {
      setResponse({
        success: false,
        message: 'Failed to transfer forms. Please try again.'
      });
    } finally {
      setTransferring(false);
    }
  };

  const handleClose = () => {
    setSelectedFormType('');
    setResponse(null);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl p-0 overflow-hidden">
        <DialogHeader className="px-6 pt-6 pb-4 border-b">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
              <ArrowRightLeft className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold text-gray-900">
                Transfer W-9 to 1099
              </DialogTitle>
              <DialogDescription className="text-sm text-gray-500">
                Select which type of 1099 form to transfer the W-9 data to
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Transfer Summary */}
          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                  <FileText className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-medium text-gray-900">
                    {transferType === 'all' ? 'Transfer All Forms' : 'Transfer Selected Forms'}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {selectedForms.length} form{selectedForms.length !== 1 ? 's' : ''} selected
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="bg-white text-gray-700 border-gray-200">
                {selectedForms.length} {selectedForms.length === 1 ? 'Form' : 'Forms'}
              </Badge>
            </div>
          </div>

          {/* Form Type Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-gray-700">Select 1099 Form Type</Label>
              <span className="text-xs text-gray-500">Required</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {FORM_1099_TYPES.map((form) => (
                <div
                  key={form.id}
                  className={`p-4 border rounded-lg cursor-pointer transition-all ${
                    selectedFormType === form.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedFormType(form.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${form.color} ${selectedFormType === form.id ? 'bg-opacity-20' : ''}`}>
                      {form.icon}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="font-medium text-gray-900">{form.name}</h3>
                        {selectedFormType === form.id ? (
                          <CheckCircle2 className="h-5 w-5 text-blue-600" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{form.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Payment Requirement Toggle */}
          <div className="flex items-center justify-between p-4 border rounded-lg bg-gray-50">
            <div className="space-y-0.5">
              <Label className="text-sm font-medium">Require Payment</Label>
              <p className="text-sm text-gray-500">
                {requirePayment 
                  ? 'Payment will be required to process this request.' 
                  : 'No payment will be required for this request.'}
              </p>
            </div>
            <Switch 
              checked={requirePayment} 
              onCheckedChange={setRequirePayment}
              className="data-[state=checked]:bg-blue-600"
            />
          </div>

          {/* Payment Details Section */}
          {requirePayment && (
            <div className="space-y-4 p-4 border rounded-lg bg-white">
              <h3 className="font-medium text-gray-900">Payment Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardName">Name on Card</Label>
                  <Input
                    id="cardName"
                    placeholder="John Doe"
                    value={paymentDetails.cardName}
                    onChange={(e) => handlePaymentDetailsChange('cardName', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cardNumber">Card Number</Label>
                  <Input
                    id="cardNumber"
                    placeholder="1234 5678 9012 3456"
                    value={paymentDetails.cardNumber}
                    onChange={(e) => handlePaymentDetailsChange('cardNumber', e.target.value.replace(/\D/g, ''))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="expiryDate">Expiry Date</Label>
                  <Input
                    id="expiryDate"
                    placeholder="MM/YY"
                    value={paymentDetails.expiryDate}
                    onChange={(e) => {
                      let value = e.target.value;
                      // Auto-format as MM/YY
                      if (value.length === 2 && !paymentDetails.expiryDate.includes('/')) {
                        value += '/';
                      }
                      handlePaymentDetailsChange('expiryDate', value);
                    }}
                    maxLength={5}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    placeholder="123"
                    type="password"
                    value={paymentDetails.cvv}
                    onChange={(e) => handlePaymentDetailsChange('cvv', e.target.value.replace(/\D/g, ''))}
                    maxLength={4}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentMethod">Payment Method</Label>
                  <Select
                    value={paymentDetails.paymentMethod}
                    onValueChange={(value) => handlePaymentDetailsChange('paymentMethod', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="credit_card">Credit Card</SelectItem>
                      <SelectItem value="debit_card">Debit Card</SelectItem>
                      <SelectItem value="paypal">PayPal</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {/* Forms to Transfer */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium text-gray-700">Forms to Transfer</Label>
              <span className="text-xs text-gray-500">{selectedForms.length} items</span>
            </div>
            <div className="border rounded-lg bg-gray-50 overflow-hidden">
              <div className="max-h-48 overflow-y-auto">
                {selectedForms.length > 0 ? (
                  <div className="divide-y divide-gray-200">
                    {selectedForms.map((form) => (
                      <div
                        key={form.id}
                        className="flex items-center justify-between p-3 hover:bg-gray-100/50 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="p-2 bg-white rounded-lg border border-gray-200">
                            <FileText className="h-4 w-4 text-gray-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-gray-900 truncate">{form.vendorName || 'No Name'}</p>
                            <p className="text-xs text-gray-500 truncate">{form.email}</p>
                          </div>
                        </div>
                        <Badge
                          variant="outline"
                          className={`text-xs font-medium ${
                            form.status === 'Completed'
                              ? 'bg-green-50 text-green-700 border-green-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}
                        >
                          {form.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-gray-500">
                    No forms selected
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Response Message */}
          {response && (
            <Alert 
              className={`border-l-4 ${
                response.success 
                  ? 'border-green-500 bg-green-50 text-green-700' 
                  : 'border-red-500 bg-red-50 text-red-700'
              }`}
            >
              {response.success ? (
                <CheckCircle2 className="h-5 w-5 text-green-600" />
              ) : (
                <AlertCircle className="h-5 w-5 text-red-600" />
              )}
              <div className="ml-3">
                <AlertTitle className="font-medium">
                  {response.success ? 'Success' : 'Error'}
                </AlertTitle>
                <AlertDescription className="text-sm">
                  {response.message}
                </AlertDescription>
              </div>
            </Alert>
          )}
        </div>

        {/* Action Buttons */}
        <DialogFooter className="px-6 py-4 border-t bg-gray-50">
          <div className="flex items-center justify-between w-full">
            <Button 
              variant="outline"
              onClick={handleClose} 
              disabled={transferring}
              className="text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <div className="flex items-center gap-3">
              {!response?.success && (
                <span className="text-sm text-gray-500">
                  {selectedForms.length} form{selectedForms.length !== 1 ? 's' : ''} selected
                </span>
              )}
              <Button 
                onClick={handleTransfer} 
                disabled={!selectedFormType || transferring}
                className={`px-4 py-2 font-medium rounded-md ${
                  !selectedFormType || transferring
                    ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                {transferring ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Transferring...
                  </>
                ) : (
                  'Transfer to 1099'
                )}
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
